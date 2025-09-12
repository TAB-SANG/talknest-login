import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const DEEPSEEK_API_KEY = Deno.env.get('xiezuoDEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// 简单的token计算
function calculateTokens(text: string): number {
  if (!text) return 0;
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const otherChars = text.length - chineseChars;
  return Math.ceil(chineseChars * 1.3 + otherChars * 0.25);
}

// 检测聊天模式
function isChatMode(prompt: string): boolean {
  const chatKeywords = ['聊天', '对话', '谈话', '交流', 'chat', '不要格式', '随便聊', '自由对话'];
  return chatKeywords.some(keyword => prompt.toLowerCase().includes(keyword.toLowerCase()));
}

// 新的AI对话生成函数
async function generateChatContent(prompt: string, systemPrompt: string, contextContent: string, chatHistory: any[]): Promise<string> {
  if (!DEEPSEEK_API_KEY) {
    throw new Error('API密钥未配置');
  }

  // 构建消息历史
  const messages = [
    { role: 'system', content: systemPrompt }
  ];

  // 添加上下文内容
  if (contextContent && contextContent.trim()) {
    messages.push({
      role: 'system',
      content: `以下是相关的上下文信息，请在回答时参考：\n${contextContent}`
    });
  }

  // 添加聊天历史（最近5轮对话）
  const recentHistory = chatHistory.slice(-10);
  for (const msg of recentHistory) {
    if (msg.role === 'user' || msg.role === 'assistant') {
      messages.push({
        role: msg.role,
        content: msg.content
      });
    }
  }

  // 添加当前用户请求
  messages.push({
    role: 'user',
    content: prompt
  });

  console.log('开始调用DeepSeek API (对话模式)，消息数量:', messages.length);
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 600000);
  
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    },
    signal: controller.signal,
    body: JSON.stringify({
      model: 'deepseek-reasoner',
      messages: messages,
      temperature: 0.7,
      max_tokens: 2000,
      stream: false
    }),
  });
  
  clearTimeout(timeoutId);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`API错误 (${response.status}):`, errorText);
    
    if (response.status === 429) {
      throw new Error('请求过于频繁，请稍后重试');
    } else if (response.status === 503) {
      throw new Error('服务暂时不可用，请稍后重试');
    } else if (response.status === 401) {
      throw new Error('API认证失败');
    } else {
      throw new Error(`API调用失败: ${response.status}`);
    }
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content || '';
  
  if (!content.trim()) {
    throw new Error('AI返回了空内容');
  }
  
  console.log(`对话内容生成成功，长度: ${content.length}字`);
  return content;
}

// 生成AI内容
async function generateContent(prompt: string, summary: string, lastChapter: string, writingPrompt?: string, writingContext?: string, additionalContext?: string): Promise<string> {
  if (!DEEPSEEK_API_KEY) {
    throw new Error('API密钥未配置');
  }

  const isChat = isChatMode(prompt);
  
  let systemPrompt = '';
  let userMessage = '';

  if (isChat) {
    // 聊天模式
    systemPrompt = writingPrompt || '你是一个友好的AI助手。请自然地与用户对话，回答问题，进行交流。';
    userMessage = prompt;
  } else {
    // 写作模式
    systemPrompt = writingPrompt || '你是一个专业的小说写作助手。请根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。';
    
    userMessage = `用户要求：${prompt}\n\n`;
    if (summary) {
      userMessage += `故事摘要：${summary}\n\n`;
    }
    if (lastChapter) {
      userMessage += `前面的内容：${lastChapter.slice(-1000)}\n\n`;
    }
    if (writingContext) {
      userMessage += `写作环境：${writingContext}\n\n`;
    }
    if (additionalContext) {
      userMessage += `参考资料：\n${additionalContext}\n\n`;
    }
    userMessage += '请创作小说的下一章节：';
  }

  console.log('开始调用DeepSeek API');
  
  // 添加超时控制
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 600000); // 10分钟API超时
  
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    },
    signal: controller.signal,
    body: JSON.stringify({
      model: 'deepseek-reasoner', // 升级到DeepSeek-R1-0528模型
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      temperature: isChat ? 0.7 : 0.8,
      max_tokens: isChat ? 2000 : 4000,
      stream: false
    }),
  });
  
  clearTimeout(timeoutId);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`API错误 (${response.status}):`, errorText);
    
    if (response.status === 429) {
      throw new Error('请求过于频繁，请稍后重试');
    } else if (response.status === 503) {
      throw new Error('服务暂时不可用，请稍后重试');
    } else if (response.status === 401) {
      throw new Error('API认证失败');
    } else {
      throw new Error(`API调用失败: ${response.status}`);
    }
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content || '';
  
  if (!content.trim()) {
    throw new Error('AI返回了空内容');
  }
  
  console.log(`内容生成成功，长度: ${content.length}字`);
  return content;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('写作AI函数被调用');

  try {
    if (!DEEPSEEK_API_KEY) {
      throw new Error('API密钥未配置');
    }

    const { 
      prompt, 
      summary, 
      lastChapter, 
      userId, 
      writingPrompt, 
      writingContext, 
      additionalContext,
      // 新的对话模式参数
      systemPrompt,
      contextType,
      contextContent,
      chatHistory
    } = await req.json();
    
    if (!prompt) {
      throw new Error('请提供写作提示词');
    }

    if (!userId) {
      throw new Error('用户未登录');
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
      throw new Error('本月token配额已用完，请升级会员计划');
    }
    
    console.log(`用户token状态: ${currentTokens}/${tokenLimit}`);
    
    // 检查是否是新的对话模式
    let content;
    if (systemPrompt && contextType !== undefined) {
      // 新的AI对话模式
      content = await generateChatContent(
        prompt,
        systemPrompt,
        contextContent || '',
        chatHistory || []
      );
    } else {
      // 原有的写作模式
      content = await generateContent(
        prompt, 
        summary || '', 
        lastChapter || '', 
        writingPrompt, 
        writingContext,
        additionalContext
      );
    }
    
    // 计算token使用量
    const inputTokens = calculateTokens(prompt + (summary || '') + (lastChapter || ''));
    const outputTokens = calculateTokens(content);
    const totalTokensUsed = inputTokens + outputTokens;
    
    console.log(`Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}`);
    
    // 更新用户token使用量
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
    }

    console.log('内容生成成功');

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('写作AI函数出错:', error);
    
    let statusCode = 500;
    if (error.message.includes('配额') || error.message.includes('token')) {
      statusCode = 403;
    } else if (error.message.includes('认证') || error.message.includes('未登录')) {
      statusCode = 401;
    } else if (error.message.includes('参数') || error.message.includes('提示词')) {
      statusCode = 400;
    }
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: statusCode, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});