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
    const { prompt, contexts = [], userId, conversationHistory = [] } = await req.json();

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

    // 构建系统提示
    const systemPrompt = `你是一个专业的小说创作助手。请根据用户的需求，创作高质量的小说内容。

要求：
1. 文笔流畅自然，语言生动
2. 情节紧凑有趣，逻辑清晰
3. 人物刻画鲜明，对话真实
4. 细节描写丰富，画面感强
5. 风格统一，符合小说体裁

请用中文回复，提供完整的小说内容。`;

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

    // 限制输入Token数，防止资源耗尽
    const MAX_INPUT_TOKENS = 8000;
    if (inputTokens > MAX_INPUT_TOKENS) {
      console.warn(`输入Token数(${inputTokens})超过限制(${MAX_INPUT_TOKENS})，将被拒绝`);
      return new Response(
        JSON.stringify({ error: `输入内容过长，请减少上下文或提示词长度。当前: ${inputTokens} tokens, 限制: ${MAX_INPUT_TOKENS} tokens` }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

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
            max_tokens: 4000, // 降低输出Token限制，减少资源消耗
            temperature: 0.8
          }),
          signal: AbortSignal.timeout(120000) // 2分钟超时
        });

        if (!response.ok) {
          const errorText = await response.text();
          const error = new Error(`API响应错误: ${response.status} ${errorText}`);
          console.error(`第${attempt}次尝试失败:`, error.message);
          
          if (attempt < 3) {
            console.warn(`第${attempt}次尝试失败，准备重试: ${error.message}`);
            // 增加重试延迟，给系统更多恢复时间
            await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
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

        const outputTokens = calculateTokens(content);
        console.log('输出token计算:', outputTokens);

        // 更新用户token使用量
        if (userId) {
          const totalNewTokens = inputTokens + outputTokens;
          await supabase
            .from('token_usage')
            .upsert({
              user_id: userId,
              total_tokens: supabase.rpc('increment', { delta: totalNewTokens })
            });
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
        
        // 检查是否为资源限制错误
        if (error.message?.includes('WORKER_LIMIT') || error.message?.includes('compute resources')) {
          console.error('检测到资源限制错误，建议减少输入内容或降低Token限制');
          return new Response(
            JSON.stringify({ 
              error: '服务器资源不足，请尝试：1) 减少上下文内容 2) 缩短提示词 3) 稍后重试',
              details: error.message 
            }),
            { 
              status: 503, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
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