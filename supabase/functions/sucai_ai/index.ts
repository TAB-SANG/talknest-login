import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Token计算函数
function calculateTokens(text: string): number {
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const otherChars = text.replace(/[\u4e00-\u9fff]/g, '').length;
  return Math.ceil(chineseChars * 1.5 + otherChars * 0.25);
}

serve(async (req) => {
  // 处理CORS预检请求
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // 检查环境变量
  const apiKey = Deno.env.get('SUCAI_DEEPSEEK_API_KEY');
  if (!apiKey) {
    console.error('SUCAI_DEEPSEEK_API_KEY 环境变量未设置');
    return new Response(
      JSON.stringify({ error: 'API密钥未配置' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const { prompt, materialType, contexts = [], userId } = await req.json();

    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 检查用户token使用情况
    if (userId) {
      const { data: tokenData } = await supabase
        .from('token_usage')
        .select('total_tokens')
        .eq('user_id', userId)
        .single();

      const { data: profileData } = await supabase
        .from('profiles')
        .select('words_quota')
        .eq('id', userId)
        .single();

      const currentTokens = tokenData?.total_tokens || 0;
      const tokenLimit = profileData?.words_quota || 500000;
      
      const inputTokens = calculateTokens(prompt + JSON.stringify(contexts));
      const estimatedOutputTokens = Math.min(inputTokens * 2, 4000);
      const totalEstimatedTokens = currentTokens + inputTokens + estimatedOutputTokens;

      if (totalEstimatedTokens > tokenLimit) {
        return new Response(
          JSON.stringify({ error: '用户token配额不足' }),
          { 
            status: 429, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    console.log('素材AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    // 根据素材类型构建不同的系统提示
    let systemPrompt;
    switch (materialType) {
      case 'character':
        systemPrompt = `你是一个专业的角色设定助手。请根据用户需求，创作详细的角色素材。

要求：
1. 包含角色的基本信息（姓名、年龄、外貌等）
2. 性格特征详细描述
3. 背景故事和经历
4. 技能、特长和弱点
5. 人际关系和社会地位
6. 适合小说创作使用

请用中文回复，提供完整的角色素材。`;
        break;
      case 'scene':
        systemPrompt = `你是一个专业的场景描写助手。请根据用户需求，创作生动的场景素材。

要求：
1. 详细的环境描述和地理位置
2. 时间背景和氛围营造
3. 视觉、听觉、嗅觉等感官细节
4. 场景的历史背景和文化特色
5. 适合不同情节发展的场景元素
6. 为小说创作提供丰富的素材

请用中文回复，提供完整的场景素材。`;
        break;
      case 'plot':
        systemPrompt = `你是一个专业的情节设计助手。请根据用户需求，创作精彩的情节素材。

要求：
1. 情节发展的起因、经过、结果
2. 冲突设置和矛盾安排
3. 转折点和高潮设计
4. 角色行为动机和心理变化
5. 情节的逻辑性和可信度
6. 适合融入小说的情节框架

请用中文回复，提供完整的情节素材。`;
        break;
      case 'dialogue':
        systemPrompt = `你是一个专业的对话创作助手。请根据用户需求，创作真实自然的对话素材。

要求：
1. 符合角色性格的对话风格
2. 推进情节发展的有效对话
3. 自然流畅的语言表达
4. 情感表达和心理活动
5. 不同场景下的对话氛围
6. 适合直接应用到小说中

请用中文回复，提供完整的对话素材。`;
        break;
      default:
        systemPrompt = `你是一个专业的创作素材助手。请根据用户的需求，生成高质量的创作素材。

要求：
1. 内容丰富详细，具有创作价值
2. 符合小说创作的实际需要
3. 描述生动具体，富有画面感
4. 逻辑清晰，结构完整
5. 语言优美，适合文学创作
6. 为后续创作提供充分的素材支撑

请用中文回复，提供完整的创作素材。`;
        break;
    }

    // 构建用户提示
    let userPrompt = prompt;
    if (contexts && contexts.length > 0) {
      userPrompt += '\n\n参考信息：\n' + contexts.map((ctx: any) => 
        `${ctx.type || '信息'}: ${ctx.content || ctx}`
      ).join('\n');
    }

    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log('输入token计算:', inputTokens);

    const API_URL = 'https://api.deepseek.com/v1/chat/completions';

    // 调用DeepSeek API的重试机制
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`素材生成第${attempt}次尝试...`);
        
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'Supabase-Functions/1.0'
          },
          body: JSON.stringify({
            model: "deepseek-reasoner",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt }
            ],
            max_tokens: 4000,
            temperature: 0.8
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          const error = new Error(`API响应错误: ${response.status} ${errorText}`);
          console.error(`第${attempt}次尝试失败:`, error.message);
          
          if (attempt < 3) {
            console.warn(`第${attempt}次尝试失败，准备重试: ${error.message}`);
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            lastError = error;
            continue;
          }
          throw error;
        }

        const data = await response.json();
        const materialContent = data.choices?.[0]?.message?.content;

        if (!materialContent) {
          throw new Error('API响应中没有找到素材内容');
        }

        // ✅ 使用DeepSeek API返回的实际token数（精准计价）
        if (!data.usage || !data.usage.total_tokens) {
          console.error('API未返回token使用数据:', data);
          throw new Error('API未返回token使用数据');
        }

        const actualPromptTokens = data.usage.prompt_tokens;
        const actualCompletionTokens = data.usage.completion_tokens;
        const actualTotalTokens = data.usage.total_tokens;

        console.log('✅ 实际token使用:', { total: actualTotalTokens });

        // 更新用户token使用量（使用原子操作）
        if (userId) {
          await supabase.rpc('increment_user_tokens', {
            p_user_id: userId,
            p_delta: actualTotalTokens
          });

          // 获取动态价格配置并记录日志
          const { data: pricingData } = await supabase.rpc('get_active_pricing');
          if (pricingData && pricingData.length > 0) {
            const pricing = pricingData[0];
            const inputCost = (actualPromptTokens / 1000) * pricing.input_price * (1 + pricing.markup_percentage / 100);
            const outputCost = (actualCompletionTokens / 1000) * pricing.output_price * (1 + pricing.markup_percentage / 100);
            const totalCost = inputCost + outputCost;

            await supabase.from('token_usage_logs').insert({
              user_id: userId,
              function_name: 'sucai_ai',
              prompt_tokens: actualPromptTokens,
              completion_tokens: actualCompletionTokens,
              total_tokens: actualTotalTokens,
              input_cost: inputCost,
              output_cost: outputCost,
              total_cost: totalCost,
              markup_percentage: pricing.markup_percentage
            });
          }
        }

        return new Response(
          JSON.stringify({ content: materialContent }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );

      } catch (error) {
        console.error(`素材生成第${attempt}次尝试出错:`, error);
        lastError = error;
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    // 所有重试都失败了
    throw lastError;

  } catch (error) {
    console.error('素材AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message || '素材生成失败' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});