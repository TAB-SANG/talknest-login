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
  const apiKey = Deno.env.get('DAGANG_DEEPSEEK_API_KEY');
  if (!apiKey) {
    console.error('DAGANG_DEEPSEEK_API_KEY 环境变量未设置');
    return new Response(
      JSON.stringify({ error: 'API密钥未配置' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const { 
      prompt, 
      customPrompt, 
      contexts = [], 
      userId, 
      conversationHistory = [],
      outlinePrompt,
      outlineContext,
      additionalContext,
      systemPrompt: customSystemPrompt
    } = await req.json();

    // 使用customPrompt或prompt（兼容两种调用方式）
    const userInput = customPrompt || prompt;
    
    // 合并contexts和additionalContext
    let allContexts = contexts;
    if (additionalContext) {
      allContexts = additionalContext;
    }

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
      
      const inputTokens = calculateTokens(userInput + (allContexts ? JSON.stringify(allContexts) : ''));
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

    console.log('大纲AI函数被调用 - 使用DeepSeek-R1-0528 reasoner模型');

    // 构建系统提示 - 优先使用前端传递的系统提示词
    const defaultSystemPrompt = `你是一个专业的小说大纲创作助手。请根据用户的需求，生成详细、有逻辑性的小说大纲。

要求：
1. 大纲结构清晰，层次分明
2. 情节发展合理，有起承转合
3. 人物设定鲜明，关系明确
4. 主题突出，内容丰富
5. 适合后续章节创作

如果用户提出修改要求，请基于之前的对话内容进行调整，保持整体的连贯性。

请用中文回复，提供完整的大纲内容。`;

    const systemPrompt = customSystemPrompt || defaultSystemPrompt;
    console.log('使用系统提示词:', customSystemPrompt ? '自定义' : '默认');

    // 构建消息数组
    const messages: any[] = [{ role: "system", content: systemPrompt }];

    // 如果有对话历史，添加到消息中（过滤掉content为空的消息）
    if (conversationHistory && conversationHistory.length > 0) {
      const validHistory = conversationHistory.filter((msg: any) => 
        msg && msg.content && msg.content.trim().length > 0
      );
      messages.push(...validHistory);
    }

    // 构建当前用户提示（只有当不是继续对话时才需要）
    if (userInput && !conversationHistory.length) {
      let userPrompt = userInput;
      
      // 添加上下文内容
      if (allContexts) {
        if (typeof allContexts === 'string' && allContexts.trim()) {
          userPrompt += '\n\n参考信息：\n' + allContexts;
        } else if (Array.isArray(allContexts) && allContexts.length > 0) {
          userPrompt += '\n\n参考信息：\n' + allContexts.map((ctx: any) => 
            `${ctx.type || '信息'}: ${ctx.content || ctx}`
          ).join('\n');
        }
      }

      messages.push({ role: "user", content: userPrompt });
    }

    const inputTokens = calculateTokens(JSON.stringify(messages));
    console.log('输入token计算:', inputTokens);

    const API_URL = 'https://api.deepseek.com/v1/chat/completions';

    // 调用DeepSeek API的重试机制
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`大纲生成第${attempt}次尝试...`);
        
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
            max_tokens: 4000,
            temperature: 0.7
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
        const outlineContent = data.choices?.[0]?.message?.content;

        if (!outlineContent) {
          throw new Error('API响应中没有找到大纲内容');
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
              function_name: 'dagang_ai',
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
          JSON.stringify({ content: outlineContent }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );

      } catch (error) {
        console.error(`大纲生成第${attempt}次尝试出错:`, error);
        lastError = error;
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    // 所有重试都失败了
    throw lastError;

  } catch (error) {
    console.error('大纲AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message || '大纲生成失败' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});