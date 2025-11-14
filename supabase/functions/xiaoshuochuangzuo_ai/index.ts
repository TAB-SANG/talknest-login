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
  const apiKey = Deno.env.get('XIAOSHUOCHUANGZUO_DEEPSEEK_API_KEY');
  if (!apiKey) {
    console.error('XIAOSHUOCHUANGZUO_DEEPSEEK_API_KEY 环境变量未设置');
    return new Response(
      JSON.stringify({ error: 'API密钥未配置' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const { prompt, contexts = [], userId, conversationHistory = [], systemPrompt: customSystemPrompt } = await req.json();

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
      
      const inputTokens = calculateTokens(prompt + (contexts ? JSON.stringify(contexts) : ''));
      const estimatedOutputTokens = Math.min(inputTokens * 3, 6000);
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

    console.log('小说创作AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    // 构建系统提示 - 优先使用前端传递的系统提示词
    const defaultSystemPrompt = `你是一个专业的小说创作助手。请根据用户的需求，创作高质量的小说内容。

要求：
1. 文笔流畅自然，语言生动
2. 情节紧凑有趣，逻辑清晰
3. 人物刻画鲜明，对话真实
4. 细节描写丰富，画面感强
5. 风格统一，符合小说体裁

请用中文回复，提供完整的小说内容。`;
    
    const systemPrompt = customSystemPrompt || defaultSystemPrompt;
    console.log('使用系统提示词:', customSystemPrompt ? '自定义' : '默认');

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

    // 构建消息数组
    const messages = [
      { role: "system", content: systemPrompt }
    ];

    // 添加对话历史
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach((msg: any) => {
        messages.push({
          role: msg.role,
          content: msg.content
        });
      });
    }

    // 添加当前用户消息
    messages.push({ role: "user", content: userPrompt });

    // 调用DeepSeek API的重试机制
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`小说创作第${attempt}次尝试...`);
        
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'Supabase-Functions/1.0'
          },
          body: JSON.stringify({
            model: "deepseek-reasoner",
            messages: messages,
            max_tokens: 6000,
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
        const content = data.choices?.[0]?.message?.content;

        if (!content) {
          throw new Error('API响应中没有找到小说内容');
        }

        // ✅ 使用DeepSeek API返回的实际token数（精准计价）
        if (!data.usage || !data.usage.total_tokens) {
          console.error('API未返回token使用数据:', data);
          throw new Error('API未返回token使用数据');
        }

        const actualPromptTokens = data.usage.prompt_tokens;
        const actualCompletionTokens = data.usage.completion_tokens;
        const actualTotalTokens = data.usage.total_tokens;

        console.log('✅ 实际token使用:', {
          prompt_tokens: actualPromptTokens,
          completion_tokens: actualCompletionTokens,
          total_tokens: actualTotalTokens,
          estimated_vs_actual: `估算:${inputTokens + calculateTokens(content)}, 实际:${actualTotalTokens}`
        });

        // 更新用户token使用量（使用原子操作）
        if (userId) {
          // 使用原子更新函数
          await supabase.rpc('increment_user_tokens', {
            p_user_id: userId,
            p_delta: actualTotalTokens
          });

          // 获取动态价格配置
          const { data: pricingData } = await supabase.rpc('get_active_pricing');
          if (pricingData && pricingData.length > 0) {
            const pricing = pricingData[0];
            
            // 计算实际费用（含加价）
            const inputCost = (actualPromptTokens / 1000) * pricing.input_price * (1 + pricing.markup_percentage / 100);
            const outputCost = (actualCompletionTokens / 1000) * pricing.output_price * (1 + pricing.markup_percentage / 100);
            const totalCost = inputCost + outputCost;

            // 记录详细日志
            await supabase.from('token_usage_logs').insert({
              user_id: userId,
              function_name: 'xiaoshuochuangzuo_ai',
              prompt_tokens: actualPromptTokens,
              completion_tokens: actualCompletionTokens,
              total_tokens: actualTotalTokens,
              input_cost: inputCost,
              output_cost: outputCost,
              total_cost: totalCost,
              markup_percentage: pricing.markup_percentage
            });

            console.log('💰 费用计算:', {
              input_cost: inputCost.toFixed(6),
              output_cost: outputCost.toFixed(6),
              total_cost: totalCost.toFixed(6),
              markup: `${pricing.markup_percentage}%`
            });
          }
        }

        return new Response(
          JSON.stringify({ content }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );

      } catch (error) {
        console.error(`小说创作第${attempt}次尝试出错:`, error);
        lastError = error;
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    // 所有重试都失败了
    throw lastError;

  } catch (error) {
    console.error('小说创作AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message || '小说创作失败' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});