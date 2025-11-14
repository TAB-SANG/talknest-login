
import { useState, useCallback, useEffect } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { Message } from '@/contexts/ApiContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { ChatMode } from '@/hooks/useChatMode';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export function useApiMessages() {
  const { getSettings } = useSettings();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [currentAbortController, setCurrentAbortController] = useState<AbortController | null>(null);
  const [lastRequestId, setLastRequestId] = useState<string | null>(null);
  const { updateTokenCount, checkLimit, isLimitExceeded, totalTokens, tokenLimit } = useTokenCount();

  // 完全重置请求状态
  const resetRequestState = useCallback(() => {
    console.log('重置请求状态');
    setIsProcessing(false);
    setRetryCount(0);
    setLastRequestId(null);
    if (currentAbortController) {
      currentAbortController.abort();
      setCurrentAbortController(null);
    }
  }, [currentAbortController]);

  // 取消当前请求
  const cancelCurrentRequest = useCallback(() => {
    console.log('取消当前请求');
    resetRequestState();
    toast.info('已取消AI请求');
  }, [resetRequestState]);

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('AI操作完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 调用写作AI服务，支持模式切换（带重试机制）
  const callWritingAI = async (prompt: string, novelId: string, mode: ChatMode = 'writing'): Promise<string> => {
    // 检查token限制
    if (isLimitExceeded || checkLimit(1000)) {
      toast.error('您的Token使用配额已耗尽，请充值获取更多配额', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      throw new Error('Token配额已耗尽，请充值');
    }

    // 重试配置
    const maxRetries = 3;
    const baseDelay = 1000; // 1秒基础延迟
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await callWritingAIWithTimeout(prompt, novelId, mode, attempt);
      } catch (error) {
        console.log(`第${attempt}次尝试失败:`, error.message);
        
        // 如果是最后一次尝试，抛出错误
        if (attempt === maxRetries) {
          throw error;
        }
        
        // 检查是否为网络相关错误，如果不是则直接抛出
        const isNetworkError = error.message.includes('fetch') || 
                              error.message.includes('timeout') || 
                              error.message.includes('network') ||
                              error.message.includes('服务暂时不可用');
        
        if (!isNetworkError) {
          throw error;
        }
        
        // 指数退避延迟
        const delay = baseDelay * Math.pow(2, attempt - 1);
        console.log(`${delay}ms后进行第${attempt + 1}次重试...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  };

  // 检查token有效性并刷新
  const ensureValidToken = async (): Promise<boolean> => {
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const tokenStr = localStorage.getItem(`sb-${projectId}-auth-token`);
      if (!tokenStr) {
        console.log('未找到认证token，需要重新登录');
        return false;
      }

      const tokenData = JSON.parse(tokenStr);
      const expiresAt = tokenData.expires_at;
      const now = Math.floor(Date.now() / 1000);
      
      // 如果token在10分钟内过期，尝试刷新
      if (expiresAt - now < 600) {
        console.log('Token即将过期，尝试刷新');
        const { supabase } = await import('@/integrations/supabase/client');
        
        // 添加重试机制和更好的错误处理
        let refreshSuccess = false;
        for (let i = 0; i < 3; i++) {
          try {
            const { error } = await supabase.auth.refreshSession();
            if (!error) {
              console.log(`Token刷新成功 (第${i + 1}次尝试)`);
              refreshSuccess = true;
              break;
            } else {
              console.warn(`Token刷新失败 (第${i + 1}次尝试):`, error);
            }
          } catch (refreshError) {
            console.error(`Token刷新异常 (第${i + 1}次尝试):`, refreshError);
          }
          
          // 如果不是最后一次尝试，等待1秒后重试
          if (i < 2) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        
        if (!refreshSuccess) {
          console.error('Token刷新失败，需要重新登录');
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('检查token有效性失败:', error);
      return false;
    }
  };

  // 带超时控制的AI调用
  const callWritingAIWithTimeout = async (prompt: string, novelId: string, mode: ChatMode, attempt: number): Promise<string> => {
    // 设置240秒超时时间，给AI充足的处理时间
    const timeoutMs = 600000; // 600秒超时，与服务端一致
    const controller = new AbortController();
    
    // 重要修复：避免取消正在进行的请求
    if (currentAbortController && !currentAbortController.signal.aborted) {
      console.log('发现正在进行的请求，但不会取消它以避免冲突');
    }
    setCurrentAbortController(controller);
    
    const timeoutId = setTimeout(() => {
      console.error(`前端请求超时 (${timeoutMs}ms)，中止请求`);
      if (!controller.signal.aborted) {
        controller.abort('timeout');
      }
    }, timeoutMs);

    console.log(`第${attempt}次尝试，超时设置为${timeoutMs}ms`);

    try {
      // **关键修复：每次AI调用前都获取最新设置**
      const currentSettings = await getSettings();
      console.log('AI调用前获取最新设置:', {
        writingPromptLength: currentSettings.writingPrompt?.length || 0,
        writingContextLength: currentSettings.writingContext?.length || 0,
        tagsPromptLength: currentSettings.tagsPrompt?.length || 0,
        tagsContextLength: currentSettings.tagsContext?.length || 0
      });
      
      // **修复：使用正确的Supabase项目引用**
      const projectRef = 'fsbrmyqvzfbndwtkiugd'; // 项目引用ID
      const apiUrl = `https://${projectRef}.supabase.co/functions/v1/writing-ai`;
      
      console.log('调用API URL:', apiUrl);
      
      // 从localStorage获取令牌
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem(`sb-${projectRef}-auth-token`);
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
          console.log('认证令牌获取成功，长度:', authToken?.length);
        } else {
          throw new Error('认证令牌未找到');
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
        throw new Error('认证令牌获取失败');
      }

      // 获取小说数据（聊天模式下可能为空）
      let novel = null;
      let lastContent = '';
      
      if (mode === 'writing' && novelId) {
        const novelsStr = localStorage.getItem('novels');
        if (novelsStr) {
          const novels = JSON.parse(novelsStr);
          novel = novels.find((n: any) => n.id === novelId);
        }

        const lastChapter = novel?.chapters?.length > 0 ? 
          novel.chapters.sort((a: any, b: any) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )[0] : null;
        
        lastContent = lastChapter ? lastChapter.content : '';
      }
      
      console.log('调用写作AI函数，URL:', apiUrl);
      console.log('模式:', mode);
      console.log('请求提示词长度:', prompt.length);
      console.log('最新一章内容长度:', lastContent.length);
      console.log('当前token使用情况:', `${totalTokens}/${tokenLimit}`);
      console.log('使用的写作提示词:', currentSettings.writingPrompt?.substring(0, 100) + '...');
      console.log('使用的写作上下文:', currentSettings.writingContext?.substring(0, 100) + '...');
      
      // **关键修复：确保传递最新的设置数据**
      // 根据模式构建最小必要请求体（聊天模式不绑定任何提示词/上下文）
      const requestBody = mode === 'chat'
        ? {
            prompt,
            userId: user?.id,
            mode
          }
        : {
            prompt,
            summary: novel?.summary || '',
            lastChapter: lastContent,
            userId: user?.id,
            mode,
            writingPrompt: currentSettings.writingPrompt,
            writingContext: currentSettings.writingContext
          };
      
      console.log('发送给AI的请求体:', {
        ...requestBody,
        writingPrompt: requestBody.writingPrompt?.substring(0, 50) + '...',
        writingContext: requestBody.writingContext?.substring(0, 50) + '...'
      });
      
      // 基础网络状态检测
      if (!navigator.onLine) {
        throw new Error('网络连接断开，请检查网络后重试');
      }
      
      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);
      headers.append('x-client-info', 'web-client');
      
      console.log(`开始发送请求到: ${apiUrl}`);
      
      // 记录AI调用日志
      const systemPrompt = getSystemPrompt('xiaoshuochuangzuo');
      const contexts = mode === 'chat' 
        ? []
        : [
            { type: '小说摘要', content: novel?.summary || '' },
            { type: '最新章节内容', content: lastContent },
            { type: '写作提示词', content: currentSettings.writingPrompt || '' },
            { type: '写作上下文', content: currentSettings.writingContext || '' }
          ];
      
      logAiCall({
        aiFunction: 'xiaoshuochuangzuo',
        systemPrompt,
        contexts,
        userPrompt: prompt,
        requestBody
      });
      
      // 优先使用 Supabase Functions 客户端调用（自动携带会话，更稳健）
      try {
        const { supabase } = await import('@/integrations/supabase/client');
        const invokeStart = Date.now();
        const { data: invokeData, error: invokeError } = await supabase.functions.invoke('xiaoshuochuangzuo_ai', {
          body: requestBody,
          headers: { 'x-client-info': 'web-client' }
        });
        const requestDuration = Date.now() - invokeStart;
        if (invokeError) {
          throw invokeError;
        }
        const content = (invokeData as any)?.content || '';
        console.log(`${mode === 'chat' ? '对话' : '章节'}内容生成成功（functions.invoke）:`, {
          length: content.length,
          mode: (invokeData as any)?.mode,
          model: (invokeData as any)?.model_used,
          duration: requestDuration
        });
        // 触发token使用量更新
        triggerAIComplete();
        return content;
      } catch (invokeErr) {
        console.warn('functions.invoke 调用失败，回退到 fetch:', invokeErr);
      }
      
      const requestStartTime = Date.now();
      
      // 创建一个新的Promise来包装fetch请求，添加更好的错误处理
      const fetchPromise = fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal: controller.signal
      }).catch(fetchError => {
        console.error('Fetch请求失败:', fetchError);
        // 如果是AbortError，保持原样抛出
        if ((fetchError as any).name === 'AbortError') {
          throw fetchError;
        }
        // 其他网络错误，包装成更友好的错误信息
        throw new Error('网络请求失败，请检查网络连接或更换更近的节点(HK/SG/JP)后重试');
      });
      
      // 发送API请求（带超时控制）
      const response = await fetchPromise;

      const requestDuration = Date.now() - requestStartTime;
      console.log(`写作AI响应状态: ${response.status} ${response.statusText}, 耗时: ${requestDuration}ms`);

      if (!response.ok) {
        let errorMessage = '生成内容失败';
        try {
          const errorData = await response.json();
          errorMessage = (errorData as any).error || errorMessage;
          console.error('错误响应数据:', errorData);
          console.error('请求详情:', {
            url: apiUrl,
            status: response.status,
            headers: Object.fromEntries(response.headers.entries())
          });
        } catch (e) {
          const text = await response.text();
          errorMessage = text || errorMessage;
          console.error('无法解析错误响应:', e, '原始响应:', text);
        }
        
        // 更详细的错误处理
        if (response.status === 404) {
          errorMessage = 'Edge Function未找到，请确认服务已正确部署';
        } else if (response.status === 401) {
          errorMessage = '认证令牌无效，请重新登录';
        } else if (response.status === 403) {
          errorMessage = '访问被拒绝，请检查权限设置';
        } else if (response.status === 429) {
          errorMessage = 'API调用频率过高，请稍后重试';
        } else if (response.status === 500) {
          errorMessage = '服务器内部错误，请稍后重试';
        } else if (response.status === 504) {
          errorMessage = '服务器响应超时，请稍后重试';
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const content = (data as any).content || '';
      
      console.log(`${mode === 'chat' ? '对话' : '章节'}内容生成成功(fetch):`, {
        length: content.length,
        mode: (data as any).mode,
        model: (data as any).model_used,
        duration: requestDuration
      });
      
      // 触发token使用量更新
      triggerAIComplete();
      
      return content;
    } catch (error) {
      // 处理中止和超时错误
      if (error.name === 'AbortError') {
        console.error(`第${attempt}次请求被中止/超时 (${timeoutMs}ms)，原因:`, controller.signal.reason);
        
        // 检查中止原因
        if (controller.signal.reason === 'timeout') {
          throw new Error(`AI服务响应超时(${timeoutMs/1000}秒)，请稍后重试`);
        } else if (controller.signal.reason === 'user_cancelled') {
          throw new Error('用户取消了请求');
        } else if (controller.signal.reason === 'new_request_started') {
          throw new Error('请求被新请求取消');
        }
        
        // 默认超时错误
        throw new Error(`AI服务响应超时，请稍后重试。请检查网络连接和服务配置。`);
      }
      
      // 网络错误处理
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error('网络连接不稳定，请检查网络后重试');
      }
      
      console.error(`${mode === 'chat' ? '对话' : '章节'}生成失败:`, error);
      throw error;
    } finally {
      clearTimeout(timeoutId);
      // 安全清理AbortController
      if (controller === currentAbortController) {
        setCurrentAbortController(null);
      }
    }
  };

  const sendMessageToAI = async (content: string, mode: ChatMode = 'writing'): Promise<Message> => {
    const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`开始新请求: ${requestId}, 模式: ${mode}`);
    
    // 防止重复请求
    if (isProcessing) {
      console.log('已有请求正在处理中，忽略新请求');
      throw new Error('请等待当前请求完成');
    }

    // 检查token限制
    if (isLimitExceeded) {
      toast.error('您的Token使用配额已耗尽，请充值获取更多配额', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      throw new Error('Token配额已耗尽，请充值');
    }

    // 先进入处理状态，确保UI立即显示等待
    setIsProcessing(true);
    setLastRequestId(requestId);
    console.log(`请求 ${requestId} 开始处理`);

    // 检查并刷新token
    const tokenValid = await ensureValidToken();
    if (!tokenValid) {
      toast.error('认证已过期，请重新登录');
      throw new Error('认证已过期');
    }
    
    try {
      // **关键修复：确保每次都获取最新设置**
      const currentSettings = await getSettings();
      console.log('发送消息前获取最新设置:', {
        writingPromptUpdated: !!currentSettings.writingPrompt,
        writingContextUpdated: !!currentSettings.writingContext
      });
      
      // 计算预估响应token数
      const estimatedResponseLength = content.length * 2;
      
      // 检查是否会超出token限制
      if (checkLimit(estimatedResponseLength)) {
        throw new Error('您的Token使用配额已耗尽，请升级会员计划获取更多配额');
      }
      
      let responseText = "";
      
      try {
        // 使用实际的写作AI功能生成内容
        const novelId = mode === 'writing' ? (localStorage.getItem('currentNovelId') || 'default') : '';
        
        console.log(`调用${mode === 'chat' ? 'AI对话' : '写作AI'}`, {
          novelId,
          promptLength: content.length,
          promptPreview: content.substring(0, 50) + '...',
          mode,
          usingLatestSettings: true
        });
        
        responseText = await callWritingAI(content, novelId, mode);
        
        console.log(`${mode === 'chat' ? 'AI对话' : '写作AI'}响应成功`, {
          responseLength: responseText.length,
          responsePreview: responseText.substring(0, 50) + '...'
        });
      } catch (aiError) {
        console.error(`调用${mode === 'chat' ? 'AI对话' : '写作AI'}失败:`, aiError);
        responseText = `${mode === 'chat' ? 'AI对话' : '写作AI'}调用失败: ${aiError.message}`;
        toast.error(`${mode === 'chat' ? 'AI对话' : '写作AI'}调用失败: ${aiError.message}`);
      }
      
      // 如果AI失败且没有返回任何内容，使用备用内容
      if (!responseText) {
        console.log('未获得任何内容，使用模拟AI回复');
        if (mode === 'chat') {
          responseText = "抱歉，我现在无法正常回复。这是一个模拟的回复，用于测试功能。在实际应用中，我会根据您的问题提供有帮助的回答。";
        } else {
          responseText = "根据您的需求，我已生成以下小说内容：\n\n";
          responseText += "《神秘之城》第一章\n\n";
          responseText += "夕阳西下，余晖洒在古老的城墙上，镀上一层金色的光芒。林默站在城门前，仰望着这座传说中的神秘之城，心中满是期待与不安。\n\n";
          responseText += "\"终于到了，\" 他低声自语，\"我找了这么久的地方。\"\n\n";
          responseText += "...\n\n";
          responseText += "这是一个模拟的 AI 生成内容。在实际应用中，会根据您在设置库中配置的提示词和上下文环境，通过 AI 模型生成更符合您需求的小说内容。";
        }
      }
      
      // 使用设置中的提示词信息
      const writingPrompt = currentSettings.writingPrompt || '';
      const writingContext = currentSettings.writingContext || '';
      
      if (writingContext && mode === 'writing') {
        responseText += "\n\n(已使用您配置的最新上下文环境作为参考)";
      }
      
      // 返回 AI 消息
      const aiMessage: Message = {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant' as const,
        content: responseText,
        timestamp: new Date().toISOString(),
      };
      
      console.log(`请求 ${requestId} 成功完成，响应长度: ${responseText.length}`);
      return aiMessage;
    } catch (error) {
      console.error(`请求 ${requestId} 失败:`, error);
      toast.error(error.message || '生成回复失败，请重试');
      throw error;
    } finally {
      // 确保完全重置状态
      setTimeout(() => {
        resetRequestState();
        console.log(`请求 ${requestId} 状态已重置`);
      }, 100);
    }
  };

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      console.log('useApiMessages 清理中...');
      resetRequestState();
    };
  }, [resetRequestState]);

  return {
    isProcessing,
    retryCount,
    sendMessageToAI,
    cancelCurrentRequest,
    resetRequestState
  };
}
