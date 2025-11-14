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
  const apiKey = Deno.env.get('FANGXIE_DEEPSEEK_API_KEY');
  if (!apiKey) {
    console.error('FANGXIE_DEEPSEEK_API_KEY 环境变量未设置');
    return new Response(
      JSON.stringify({ error: 'API密钥未配置' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const requestBody = await req.json();
    
    // 支持检查API密钥
    if (requestBody.checkApiKey) {
      return new Response(
        JSON.stringify({ hasApiKey: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const { 
      prompt, 
      contexts = [], 
      userId, 
      conversationHistory = [],
      batchInfo 
    } = requestBody;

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
      
      const inputTokens = calculateTokens((prompt || '') + JSON.stringify(contexts) + JSON.stringify(conversationHistory));
      const estimatedOutputTokens = Math.min(inputTokens * 2, 8000);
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

    console.log('仿写AI函数被调用 - 使用DeepSeek-R1模型');
    if (batchInfo) {
      console.log(`批次信息: 第${batchInfo.current}/${batchInfo.total}批，目标字数: ${batchInfo.targetWords}`);
    }

    // 构建系统提示
    const systemPrompt = `你是一个专业的文本仿写助手。请根据用户提供的参考文本和要求，创作具有相似风格和特点的新内容。

要求：
1. 深入理解参考文本的写作风格和特点
2. 保持相似的语言风格、句式结构和表达方式
3. 创作新的内容，避免直接复制原文
4. 确保仿写内容质量高、逻辑清晰
5. 符合目标风格的特色和要求
${batchInfo ? `6. 本次生成第${batchInfo.current}章（共${batchInfo.total}章），请生成约${batchInfo.targetWords}字` : ''}

请用中文回复，提供高质量的仿写内容。直接输出仿写结果，不要加任何解释。`;

    // 构建消息历史
    const messages: any[] = [
      { role: "system", content: systemPrompt }
    ];
    
    // 添加对话历史
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach((msg: any) => {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        });
      });
    }
    
    // 构建当前用户提示
    let userPrompt = prompt || '';
    
    if (contexts && contexts.length > 0) {
      userPrompt += '\n\n参考信息：\n' + contexts.map((ctx: any) => 
        `【${ctx.type || '信息'}】${ctx.content || ctx}`
      ).join('\n\n');
    }
    
    if (batchInfo) {
      userPrompt += `\n\n当前是第${batchInfo.current}章（共${batchInfo.total}章），请生成约${batchInfo.targetWords}字的内容。`;
    }
    
    messages.push({ role: "user", content: userPrompt });

    const allMessagesText = messages.map(m => m.content).join(' ');
    const inputTokens = calculateTokens(allMessagesText);
    console.log('输入token计算:', inputTokens);

    const API_URL = 'https://api.deepseek.com/v1/chat/completions';

    // 调用DeepSeek API的重试机制
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`仿写生成第${attempt}次尝试...`);
        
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
            max_tokens: batchInfo ? Math.min(batchInfo.targetWords * 2, 8000) : 5000,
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
        const imitationContent = data.choices?.[0]?.message?.content;

        if (!imitationContent) {
          throw new Error('API响应中没有找到仿写内容');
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
              function_name: 'fangxie_ai',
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
          JSON.stringify({ content: imitationContent }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );

      } catch (error) {
        console.error(`仿写生成第${attempt}次尝试出错:`, error);
        lastError = error;
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    // 所有重试都失败了
    throw lastError;

  } catch (error) {
    console.error('仿写AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message || '仿写失败' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});