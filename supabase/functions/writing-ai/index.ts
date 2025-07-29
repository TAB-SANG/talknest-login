
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

// 使用专门的写作AI密钥
const DEEPSEEK_API_KEY = Deno.env.get('xiezuoDEEPSEEK_API_KEY');
const API_URL = "https://api.deepseek.com/v1/chat/completions";

// 验证API密钥
if (!DEEPSEEK_API_KEY) {
  console.error('CRITICAL: xiezuoDEEPSEEK_API_KEY is not configured');
}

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
  // 更完善的长度检测正则表达式
  const lengthMatches = prompt.match(/(\d+)\s*[字汉字个字符words以上]+/i) || 
                       prompt.match(/[至到达超过以上不少于]\s*(\d+)\s*[字汉字个字符words]/i) ||
                       prompt.match(/(\d+)\s*[字汉字个字符words]/);
  
  if (lengthMatches) {
    const requestedLength = parseInt(lengthMatches[1]);
    console.log(`检测到用户要求长度: ${requestedLength}字`);
    return Math.min(requestedLength, 10000); // 提高最大长度到10000字
  }
  
  // 检查是否有"长篇"、"详细"等关键词
  if (prompt.includes('长篇') || prompt.includes('详细') || prompt.includes('详细描写')) {
    console.log('检测到长篇写作要求，设置为5000字');
    return 5000;
  }
  
  console.log('使用默认长度: 3000字');
  return 3000; // 提高默认长度到3000字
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

// 选择最佳模型
function selectOptimalModel(isChatMode: boolean, isHelpMode: boolean, contentLength: number): string {
  // 聊天模式和帮助模式使用标准chat模型
  if (isChatMode || isHelpMode) {
    return 'deepseek-chat';
  }
  
  // 写作模式统一使用chat模型，稳定可靠
  return 'deepseek-chat';
}

// 重试机制配置
const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 5000,
  backoffMultiplier: 2
};

// 智能重试函数
async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  context: string,
  maxRetries = RETRY_CONFIG.maxRetries
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = Math.min(
          RETRY_CONFIG.initialDelay * Math.pow(RETRY_CONFIG.backoffMultiplier, attempt - 1),
          RETRY_CONFIG.maxDelay
        );
        console.log(`${context} - 第${attempt}次重试，延迟${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      
      return await operation();
    } catch (error) {
      lastError = error as Error;
      console.error(`${context} - 第${attempt + 1}次尝试失败:`, error.message);
      
      // 不重试的错误类型
      if (
        error.message.includes('配额') ||
        error.message.includes('认证') ||
        error.message.includes('参数') ||
        error.message.includes('400') ||
        error.message.includes('401') ||
        error.message.includes('403')
      ) {
        console.log(`${context} - 检测到不可重试错误，停止重试`);
        break;
      }
      
      if (attempt === maxRetries) {
        console.error(`${context} - 达到最大重试次数，失败`);
        break;
      }
    }
  }
  
  throw lastError;
}

// 分段生成长内容（优化版）
async function generateLongContent(prompt: string, summary: string, lastChapter: string, userId: string, maxLength: number, writingPrompt?: string, writingContext?: string): Promise<string> {
  const segmentLength = 1500; // 进一步减少单段长度，提高稳定性
  const segments = Math.ceil(maxLength / segmentLength);
  let fullContent = '';
  let consecutiveFailures = 0;
  const maxConsecutiveFailures = 2;
  
  console.log(`开始分段生成：总共 ${segments} 段，每段 ${segmentLength} 字`);
  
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
    
    try {
      console.log(`正在生成第 ${i + 1}/${segments} 段...`);
      
      const segmentContent = await retryWithBackoff(
        () => generateSingleSegment(
          segmentPrompt,
          summary,
          lastChapter + fullContent,
          userId,
          writingPrompt,
          writingContext,
          segmentLength,
          consecutiveFailures > 0 // 如果有失败，使用快速模式
        ),
        `分段生成-第${i + 1}段`,
        2 // 分段生成使用较少重试次数
      );
      
      console.log(`第 ${i + 1} 段生成完成，长度 ${segmentContent.length}`);
      fullContent += segmentContent;
      consecutiveFailures = 0; // 重置连续失败计数
      
      // 如果生成的内容已经满足用户需求，提前结束
      if (fullContent.length >= maxLength) {
        console.log(`内容长度已达到要求 (${fullContent.length}/${maxLength})，提前结束`);
        break;
      }
      
      // 添加段间延迟，避免API限流
      if (i < segments - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`第 ${i + 1} 段生成失败:`, error);
      consecutiveFailures++;
      
      if (consecutiveFailures >= maxConsecutiveFailures) {
        console.error(`连续失败次数过多，结束生成`);
        if (fullContent.length === 0) {
          throw new Error('内容生成完全失败，请检查网络连接后重试');
        }
        console.log(`部分生成成功，返回已生成的 ${fullContent.length} 字内容`);
        break;
      }
      
      // 添加失败后的恢复延迟
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 重试当前段
      i--;
      console.log(`准备重试第 ${i + 2} 段...`);
    }
  }
  
  return fullContent;
}

// 生成单个段落（完全优化版）
async function generateSingleSegment(prompt: string, summary: string, previousContent: string, userId: string, writingPrompt?: string, writingContext?: string, maxTokens: number = 2000, useFastModel: boolean = false): Promise<string> {
  const isChatMode = detectChatMode(prompt);
  const isHelpMode = detectHelpMode(prompt);
  
  // 选择最佳模型 - 统一使用deepseek-chat
  const selectedModel = 'deepseek-chat';
  
  console.log(`生成段落开始 - 模式: ${isHelpMode ? '帮助' : isChatMode ? '聊天' : '写作'}, 模型: ${selectedModel}, 快速模式: ${useFastModel}`);
  
  let systemPrompt: string;
  
  if (isHelpMode) {
    // 软件帮助模式
    systemPrompt = getHelpModePrompt();
  } else if (isChatMode) {
    // 聊天模式：使用调试系统的聊天提示词
    systemPrompt = writingPrompt || '你是一个友好的AI助手。请自然地与用户对话，回答问题，进行交流。不需要遵循任何特定格式，保持对话的自然性和趣味性。';
  } else {
    // 写作模式：使用调试系统的写作提示词
    let basePrompt = writingPrompt || '你是一个富有创造力的小说写作助手。请根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。';
    
    // 根据快速模式调整要求
    if (!useFastModel && maxTokens >= 2000) {
      basePrompt += `\n\n【重要要求】请生成丰富详细的内容，包含：
1. 生动的对话和人物互动
2. 细腻的环境描写
3. 深入的心理活动描述
4. 合理的情节发展
5. 引人入胜的故事展开

请确保内容充实有趣，字数不少于${Math.max(1500, maxTokens * 0.8)}字。`;
    } else {
      basePrompt += `\n\n请生成引人入胜的故事内容，包含对话、描写和情节发展。`;
    }
    
    systemPrompt = basePrompt;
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
      // 动态调整上下文长度
      const contextLength = useFastModel ? 800 : Math.min(1200, previousContent.length);
      const context = previousContent.slice(-contextLength);
      userPrompt += `前面的内容：${context}\n\n`;
    }
    
    if (writingContext) {
      userPrompt += `写作上下文环境：${writingContext}\n\n`;
    }
    
    userPrompt += `请创作小说的下一章节：`;
  }
  
  // 计算最适合的max_tokens
  const inputTokens = calculateTokens(systemPrompt + userPrompt);
  let maxResponseTokens;
  
  if (!isChatMode && !isHelpMode) {
    // 写作模式：根据快速模式调整
    if (useFastModel) {
      maxResponseTokens = Math.min(maxTokens * 1.2, 4000);
    } else {
      maxResponseTokens = Math.min(maxTokens * 1.5, 8000);
    }
  } else {
    // 聊天和帮助模式：使用保守设置
    maxResponseTokens = Math.min(maxTokens * 1.2, 4000);
  }
  
  console.log(`生成段落 - 输入tokens: ${inputTokens}, 最大响应tokens: ${maxResponseTokens}, 模式: ${isHelpMode ? '帮助' : isChatMode ? '聊天' : '写作'}, 模型: ${selectedModel}`);
  
  // 检查API密钥
  if (!DEEPSEEK_API_KEY) {
    console.error('DeepSeek API密钥未配置');
    throw new Error('服务配置错误：API密钥未设置');
  }
  
  // 优化超时控制 - 根据模式调整超时时间
  const timeoutDuration = useFastModel ? 30000 : 45000; // 快速模式30秒，普通模式45秒
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    console.log(`API请求超时 (${timeoutDuration}ms)，中止请求`);
    controller.abort();
  }, timeoutDuration);

  const startTime = Date.now();

  try {
    console.log(`向DeepSeek API发送请求: ${API_URL}`);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'User-Agent': 'Supabase-Functions/1.0'
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: isHelpMode ? 0.3 : isChatMode ? 0.7 : (useFastModel ? 0.7 : 0.8),
        max_tokens: maxResponseTokens,
        stream: false
      }),
      signal: controller.signal
    });

    const duration = Date.now() - startTime;
    console.log(`API调用完成，耗时: ${duration}ms, 状态: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`DeepSeek API错误 (${response.status}):`, errorText);
      
      // 详细错误处理
      if (response.status === 429) {
        throw new Error('API请求频率超限，请稍后重试');
      } else if (response.status === 503 || response.status === 502) {
        throw new Error('服务暂时不可用');
      } else if (response.status === 504) {
        throw new Error('请求超时');
      } else if (response.status === 400) {
        throw new Error('请求参数错误');
      } else if (response.status === 401) {
        throw new Error('API认证失败');
      } else {
        throw new Error(`DeepSeek API错误 (${response.status}): ${errorText}`);
      }
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    
    if (!content.trim()) {
      throw new Error('AI返回了空内容，请重试');
    }
    
    // 立即清除超时，避免冲突
    clearTimeout(timeoutId);
    
    console.log(`内容生成成功 - 模型: ${selectedModel}, 长度: ${content.length}字, 耗时: ${duration}ms`);
    
    return content;
  } catch (error) {
    // 立即清除超时
    clearTimeout(timeoutId);
    
    const duration = Date.now() - startTime;
    console.error(`段落生成失败 (${duration}ms):`, error);
    
    // 规范化错误消息
    if (error.name === 'AbortError') {
      throw new Error('请求超时，请稍后重试');
    } else if (error.message.includes('fetch')) {
      throw new Error('网络连接失败，请检查网络连接');
    }
    
    throw error;
  } finally {
    // 在finally中清除超时，确保总是执行
    clearTimeout(timeoutId);
  }
}

// 模型健康检查
async function checkModelHealth(model: string): Promise<boolean> {
  try {
    const testResponse = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: "测试" }],
        max_tokens: 10
      })
    });
    
    return testResponse.ok;
  } catch (error) {
    console.error(`模型 ${model} 健康检查失败:`, error);
    return false;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const requestStartTime = Date.now();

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
    
    console.log('写作AI函数被调用 - 支持智能模型选择和降级策略');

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
    
    // 选择最佳模型
    const selectedModel = selectOptimalModel(isChatMode, isHelpMode, requestedLength);
    
    console.log(`内容生成设置 - 模式: ${isHelpMode ? '帮助' : isChatMode ? '聊天' : '写作'}, 要求长度: ${requestedLength}字, 选择模型: ${selectedModel}`);
    
    let content: string;
    
    try {
      if (requestedLength > 4000 && !isChatMode && !isHelpMode) {
        // 长内容生成（仅写作模式，4000字以上时启用分段）
        console.log(`开始长内容分段生成 - 要求长度: ${requestedLength}字`);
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
        // 单段生成（包括3000-4000字的内容）- 使用重试机制
        console.log(`开始单段内容生成 - 要求长度: ${requestedLength}字`);
        content = await retryWithBackoff(
          () => generateSingleSegment(
            prompt, 
            summary || '', 
            lastChapter || '', 
            userId, 
            writingPrompt, 
            writingContext,
            requestedLength
          ),
          '单段内容生成',
          3 // 单段生成使用3次重试
        );
      }
    } catch (error) {
      console.error('内容生成失败，尝试降级策略:', error);
      
      // 降级策略：使用快速模型重试
      if (error.message.includes('超时') || error.message.includes('不可用')) {
        console.log('使用降级策略：切换到快速模型');
        try {
          content = await generateSingleSegment(
            prompt, 
            summary || '', 
            lastChapter || '', 
            userId, 
            writingPrompt, 
            writingContext,
            Math.min(requestedLength, 2000), // 降级时减少长度
            true // 使用快速模型
          );
          console.log('降级策略成功');
        } catch (fallbackError) {
          console.error('降级策略也失败:', fallbackError);
          throw new Error('服务暂时不可用，请稍后重试');
        }
      } else {
        throw error;
      }
    }
    
    // 计算token使用量
    const inputTokens = calculateTokens(prompt + (summary || '') + (lastChapter || ''));
    const outputTokens = calculateTokens(content);
    const totalTokensUsed = inputTokens + outputTokens;
    
    const requestDuration = Date.now() - requestStartTime;
    console.log(`Token使用统计: 输入=${inputTokens}, 输出=${outputTokens}, 总计=${totalTokensUsed}, 总耗时=${requestDuration}ms`);
    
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
    console.log(`内容生成成功 - 模式: ${finalMode}, 长度: ${content.length}字, 使用模型: ${selectedModel}, 总耗时: ${requestDuration}ms`);

    // 性能监控预警
    if (requestDuration > 30000) {
      console.warn(`请求耗时过长: ${requestDuration}ms，建议优化`);
    }

    return new Response(
      JSON.stringify({ 
        content, 
        mode: finalMode,
        model_used: selectedModel,
        generation_time: requestDuration
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    const requestDuration = Date.now() - requestStartTime;
    console.error(`写作AI函数出错 (${requestDuration}ms):`, error);
    
    // 详细错误分类和处理
    let errorMessage = error.message;
    let statusCode = 500;
    
    if (error.message.includes('配额') || error.message.includes('token')) {
      statusCode = 403;
    } else if (error.message.includes('认证') || error.message.includes('未登录')) {
      statusCode = 401;
    } else if (error.message.includes('参数') || error.message.includes('提示词')) {
      statusCode = 400;
    } else if (error.message.includes('超时') || error.message.includes('不可用')) {
      statusCode = 504;
      errorMessage = '服务暂时繁忙，请稍后重试';
    }
    
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        error_code: statusCode,
        request_duration: requestDuration
      }),
      { 
        status: statusCode, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
