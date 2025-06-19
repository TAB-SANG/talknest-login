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

// 检测是否为软件帮助请求
function detectHelpMode(prompt: string): boolean {
  const helpKeywords = [
    '怎么', '如何', '怎样', '不知道', '不会', '不懂',
    '帮助', '指导', '教程', '步骤', '操作', '使用',
    '怎么用', '怎么做', '怎么操作', '怎么设置',
    '软件操作', '功能使用', '页面操作',
    'help', 'how', 'guide', 'tutorial'
  ];
  
  const softwareFeatures = [
    '标签库', '知识库', '设置库', '大纲库', '小说创作',
    '云端', '同步', '润色', '写作AI', '标签维度',
    '提示词', '上下文', '规则', '大纲生成'
  ];
  
  const hasHelpKeyword = helpKeywords.some(keyword => 
    prompt.toLowerCase().includes(keyword.toLowerCase())
  );
  
  const hasSoftwareFeature = softwareFeatures.some(feature => 
    prompt.includes(feature)
  );
  
  return hasHelpKeyword || hasSoftwareFeature;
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

// 获取帮助模式的系统提示词
function getHelpModePrompt(): string {
  return `你是一个专业的小说创作软件使用助手，熟悉软件的所有功能和操作流程。

主要功能模块：
1. 标签库（知识库）：生成和管理标签维度，支持轴-标签-解释的三层结构
2. 设置库：配置四种AI提示词（标签、写作、摘要、大纲）和上下文环境
3. 大纲库：创建规则并生成小说大纲，支持文件管理和云端同步
4. 小说创作：AI写作功能，支持写作模式和聊天模式切换
5. 润色AI：文本优化和改进功能
6. 云端操作：文件上传、下载、同步功能

你的任务：
- 为用户提供具体、实用的操作指导
- 解答软件使用中的问题
- 推荐最佳使用方法和工作流程
- 帮助用户解决常见问题和错误

回答要求：
- 用友好、专业的语气
- 提供具体的操作步骤
- 指出注意事项和常见陷阱
- 根据用户需求推荐相关功能
- 如果问题不明确，主动询问详细需求`;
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
  const isHelpMode = detectHelpMode(prompt);
  
  let systemPrompt: string;
  
  if (isHelpMode) {
    // 软件帮助模式
    systemPrompt = getHelpModePrompt();
  } else if (isChatMode) {
    // 聊天模式：使用调试系统的聊天提示词
    systemPrompt = writingPrompt || '你是一个友好的AI助手。请自然地与用户对话，回答问题，进行交流。不需要遵循任何特定格式，保持对话的自然性和趣味性。';
  } else {
    // 写作模式：使用调试系统的写作提示词
    systemPrompt = writingPrompt || '你是一个富有创造力的小说写作助手。请根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。';
  }

  let userPrompt = `用户要求：${prompt}\n\n`;
  
  if (isHelpMode) {
    // 帮助模式不需要小说相关上下文
    userPrompt = prompt;
  } else if (!isChatMode) {
    // 写作模式需要小说上下文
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
  
  console.log(`生成段落 - 输入tokens: ${inputTokens}, 最大响应tokens: ${maxResponseTokens}, 模式: ${isHelpMode ? '帮助' : isChatMode ? '聊天' : '写作'}`);

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: "deepseek-reasoner",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: isHelpMode ? 0.3 : isChatMode ? 0.7 : 0.8,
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
    
    console.log('写作AI函数被调用 - 使用DeepSeek-R1-0528模型支持写作/聊天/帮助三种模式');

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
    
    // 检测内容长度需求和模式
    const requestedLength = detectContentLength(prompt);
    const isChatMode = detectChatMode(prompt) || mode === 'chat';
    const isHelpMode = detectHelpMode(prompt);
    
    console.log(`内容生成设置 - 模式: ${isHelpMode ? '帮助' : isChatMode ? '聊天' : '写作'}, 要求长度: ${requestedLength}字`);
    
    let content: string;
    
    if (requestedLength > 3000 && !isChatMode && !isHelpMode) {
      // 长内容生成（仅写作模式）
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
        isHelpMode ? 4000 : isChatMode ? 8000 : requestedLength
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

    const finalMode = isHelpMode ? 'help' : isChatMode ? 'chat' : 'writing';
    console.log(`内容生成成功 - 模式: ${finalMode}, 长度: ${content.length}字`);

    return new Response(
      JSON.stringify({ content, mode: finalMode }),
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
