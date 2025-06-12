
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用专门的写作AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('xiezuoDEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Token计算函数 - 中文按1.3倍字符数，英文按0.25倍字符数
function calculateTokens(text: string): number {
  if (!text) return 0;
  
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const otherChars = text.length - chineseChars;
  
  return Math.ceil(chineseChars * 1.3 + otherChars * 0.25);
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!DEEPSEEK_API_KEY) {
      console.error("写作AI密钥未配置");
      return new Response(
        JSON.stringify({ error: '服务器配置错误: 写作AI密钥(xiezuoDEEPSEEK_API_KEY)未设置' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('写作AI函数被调用 - 使用xiezuoDEEPSEEK_API_KEY');

    const requestBody = await req.json();
    const { prompt, summary, lastChapter, userId, writingPrompt, writingContext } = requestBody;
    
    if (!prompt) {
      console.error('请求缺少必要的prompt参数');
      return new Response(
        JSON.stringify({ error: '请提供写作提示词' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    if (!userId) {
      console.error('请求缺少用户ID');
      return new Response(
        JSON.stringify({ error: '用户未登录' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    // 初始化Supabase客户端
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase配置缺失');
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // 检查用户token限制
    const { data: tokenUsage } = await supabase
      .from('token_usage')
      .select('total_tokens')
      .eq('user_id', userId)
      .maybeSingle();
      
    const { data: profile } = await supabase
      .from('profiles')
      .select('words_quota')
      .eq('id', userId)
      .maybeSingle();
      
    const currentTokens = tokenUsage?.total_tokens || 0;
    const tokenLimit = profile?.words_quota || 10000;
    
    if (currentTokens >= tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本月token配额已用完，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log(`用户token状态: ${currentTokens}/${tokenLimit}`);
    
    // 使用从前端传来的提示词，如果没有则使用默认值
    const systemPrompt = writingPrompt || `你是一个富有创造力的小说写作助手。你的任务是根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。
    你的写作应该保持一致的风格和语调，并且与之前的内容自然衔接。
    请注意，你需要继续故事的发展，而不是重写或总结已有的内容。
    请创作出细节丰富、对话生动、情节引人入胜的章节内容。`;

    let userPrompt = `写作提示：${prompt}\n\n`;
    
    if (summary) {
      userPrompt += `故事摘要：${summary}\n\n`;
    }
    
    if (lastChapter) {
      userPrompt += `最后一章内容：${lastChapter}\n\n`;
    }
    
    if (writingContext) {
      userPrompt += `写作上下文环境：${writingContext}\n\n`;
    }
    
    userPrompt += "请创作小说的下一章节：";
    
    // 计算输入token
    const inputTokens = calculateTokens(systemPrompt + userPrompt);
    console.log(`输入token计算: ${inputTokens}`);
    
    // 预估检查：如果输入+预估输出会超过限制，直接拒绝
    const estimatedOutputTokens = Math.min(2000, inputTokens * 2); // 预估输出不超过2000token
    if (currentTokens + inputTokens + estimatedOutputTokens > tokenLimit) {
      return new Response(
        JSON.stringify({ error: '本次操作预计会超出token限制，请升级会员计划' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    console.log('准备调用DeepSeek API进行写作');

    // 调用DeepSeek API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.8,
        max_tokens: 2000
      })
    });

    console.log('DeepSeek API响应状态:', response.status);

    if (!response.ok) {
      let errorText;
      try {
        errorText = await response.text();
        console.error('DeepSeek API错误响应:', errorText);
      } catch (e) {
        errorText = '无法获取错误详情';
        console.error('获取错误响应文本失败:', e);
      }
      
      let errorMessage = 'DeepSeek API错误';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error?.message || errorData.error || errorMessage;
      } catch (e) {
        errorMessage = errorText || errorMessage;
      }
      
      return new Response(
        JSON.stringify({ error: `DeepSeek API错误: ${errorMessage}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('API响应格式不符合预期:', data);
      return new Response(
        JSON.stringify({ error: 'API响应格式不符合预期' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
    
    const content = data.choices[0].message.content;
    
    // 计算输出token
    const outputTokens = calculateTokens(content);
    const totalTokensUsed = inputTokens + outputTokens;
    
    console.log(`Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}`);
    
    // 更新用户token使用量 - 使用UPSERT避免唯一约束冲突
    try {
      const { error: updateError } = await supabase
        .from('token_usage')
        .upsert({
          user_id: userId,
          total_tokens: currentTokens + totalTokensUsed,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });
        
      if (updateError) {
        console.error('更新token使用量失败:', updateError);
      } else {
        console.log(`成功更新用户${userId}的token使用量: +${totalTokensUsed} = ${currentTokens + totalTokensUsed}`);
      }
    } catch (usageError) {
      console.error('token使用量统计失败:', usageError);
    }

    console.log('章节内容生成成功, 长度:', content.length);

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('写作AI函数出错:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
