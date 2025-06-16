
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

// 检测用户是否要求聊天模式
function detectChatMode(prompt: string): boolean {
  const chatKeywords = ['聊天', '对话', '谈话', '交流', 'chat', '不要格式', '随便聊', '自由对话'];
  return chatKeywords.some(keyword => prompt.toLowerCase().includes(keyword.toLowerCase()));
}

// 检测用户要求的内容长度
function detectContentLength(prompt: string): number {
  const lengthMatches = prompt.match(/(\d+)[字|汉字|字符|words]/);
  if (lengthMatches) {
    const requestedLength = parseInt(lengthMatches[1]);
    return Math.min(requestedLength, 10000); // 最大10000字
  }
  return 2000; // 默认长度
}

// 获取可配置的提示词
function getConfigurablePrompt(promptId: string, defaultPrompt: string): string {
  // 这里可以从数据库或其他存储获取用户自定义的提示词
  // 目前先返回默认值
  return defaultPrompt;
}

// 分段生成长内容
async function generateLongContent(prompt: string, summary: string, lastChapter: string, userId: string, maxLength: number, writingPrompt?: string, writingContext?: string): Promise<string> {
  const segmentLength = 3000; // 每段3000字
  const segments = Math.ceil(maxLength / segmentLength);
  let fullContent = '';
  
  for (let i = 0; i < segments; i++) {
    const isFirstSegment = i === 0;
    const isLastSegment = i === segments - 1;
    
    let segmentPrompt = prompt;
    if (!isFirstSegment) {
      segmentPrompt = `继续前面的内容，请生成第${i + 1}段内容：${prompt}`;
    }
    if (isLastSegment) {
      segmentPrompt += `\n注意：这是最后一段，请适当收尾。`;
    }
    
    const segmentContent = await generateSingleSegment(
      segmentPrompt,
      summary,
      lastChapter + fullContent,
      userId,
      writingPrompt,
      writingContext,
      segmentLength
    );
    
    fullContent += segmentContent;
    
    // 如果生成的内容已经满足用户需求，提前结束
    if (fullContent.length >= maxLength) {
      break;
    }
  }
  
  return fullContent;
}

// 生成单个段落
async function generateSingleSegment(prompt: string, summary: string, previousContent: string, userId: string, writingPrompt?: string, writingContext?: string, maxTokens: number = 3000): Promise<string> {
  const isChatMode = detectChatMode(prompt);
  
  let systemPrompt: string;
  
  if (isChatMode) {
    // 聊天模式：使用可配置的聊天提示词
    systemPrompt = getConfigurablePrompt(
      'chat-system-prompt',
      `你是一个友好的AI助手。请自然地与用户对话，回答问题，进行交流。不需要遵循任何特定格式，保持对话的自然性和趣味性。`
    );
  } else {
    // 写作模式：使用可配置的写作提示词，优先使用用户自定义的writingPrompt
    const defaultWritingPrompt = `你是一个富有创造力的小说写作助手。

重要指导原则：
1. 优先遵循用户的明确要求和指示
2. 如果用户要求特定长度，请努力达到该长度要求
3. 如果用户要求聊天或对话模式，请忽略小说格式要求
4. 保持内容的连贯性和质量

你的任务是根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。
你的写作应该保持一致的风格和语调，并且与之前的内容自然衔接。
请注意，你需要继续故事的发展，而不是重写或总结已有的内容。
请创作出细节丰富、对话生动、情节引人入胜的章节内容。`;
    
    systemPrompt = writingPrompt || getConfigurablePrompt('writing-system-prompt', defaultWritingPrompt);
  }

  let userPrompt = `用户要求：${prompt}\n\n`;
  
  if (!isChatMode) {
    if (summary) {
      userPrompt += `故事摘要：${summary}\n\n`;
    }
    
    if (previousContent) {
      // 只取最后2000字符作为上下文，避免超出限制
      const contextLength = Math.min(2000, previousContent.length);
      const context = previousContent.slice(-contextLength);
      userPrompt += `前面的内容：${context}\n\n`;
    }
    
    if (writingContext) {
      userPrompt += `写作上下文环境：${writingContext}\n\n`;
    }
    
    userPrompt += "请创作小说的下一章节：";
  }
  
  // 计算最适合的max_tokens
  const inputTokens = calculateTokens(systemPrompt + userPrompt);
  const maxResponseTokens = Math.min(maxTokens * 1.5, 16000); // DeepSeek的最大限制
  
  console.log(`生成段落 - 输入tokens: ${inputTokens}, 最大响应tokens: ${maxResponseTokens}, 模式: ${isChatMode ? '聊天' : '写作'}`);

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
      temperature: isChatMode ? 0.7 : 0.8,
      max_tokens: maxResponseTokens
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API错误: ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content || '';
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
    
    console.log('写作AI函数被调用 - 使用xiezuoDEEPSEEK_API_KEY和可配置提示词');

    const requestBody = await req.json();
    const { prompt, summary, lastChapter, userId, writingPrompt, writingContext, mode } = requestBody;
    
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
    
    // 检测内容长度需求
    const requestedLength = detectContentLength(prompt);
    const isChatMode = detectChatMode(prompt) || mode === 'chat';
    
    console.log(`内容生成设置 - 模式: ${isChatMode ? '聊天' : '写作'}, 要求长度: ${requestedLength}字`);
    
    let content: string;
    
    if (requestedLength > 3000 && !isChatMode) {
      // 长内容生成
      content = await generateLongContent(
        prompt, 
        summary || '', 
        lastChapter || '', 
        userId, 
        requestedLength, 
        writingPrompt, 
        writingContext
      );
    } else {
      // 单段生成
      content = await generateSingleSegment(
        prompt, 
        summary || '', 
        lastChapter || '', 
        userId, 
        writingPrompt, 
        writingContext,
        isChatMode ? 8000 : requestedLength
      );
    }
    
    // 计算token使用量
    const inputTokens = calculateTokens(prompt + (summary || '') + (lastChapter || ''));
    const outputTokens = calculateTokens(content);
    const totalTokensUsed = inputTokens + outputTokens;
    
    console.log(`Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}`);
    
    // 更新用户token使用量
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

    console.log(`内容生成成功 - 模式: ${isChatMode ? '聊天' : '写作'}, 长度: ${content.length}字`);

    return new Response(
      JSON.stringify({ content, mode: isChatMode ? 'chat' : 'writing' }),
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
