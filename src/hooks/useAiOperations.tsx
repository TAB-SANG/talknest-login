import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { formatPrompt } from '@/utils/promptFormatter';
import { logAiCall } from '@/utils/aiDebugLogger';

interface APIResponse {
  summary?: string;
  content?: string;
  tags?: string[];
  error?: string;
}

const getLastChapterContent = (novel: Novel): string => {
  if (!novel || !novel.chapters || novel.chapters.length === 0) {
    return '';
  }
  return novel.chapters[novel.chapters.length - 1].content || '';
};

const getAllChaptersContent = (novel: Novel): string => {
  if (!novel || !novel.chapters || novel.chapters.length === 0) {
    return '';
  }
  return novel.chapters.map((chapter, index) => `第${index + 1}章 ${chapter.title}\n\n${chapter.content || ''}`).join('\n\n---\n\n');
};

export default function useAiOperations(novels: Novel[], updateNovelSummary: (novelId: string, summary: string) => void) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  const { showTip } = useAiFunctionTips();
  
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('AI操作完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 检查token限制的通用函数
  const checkTokenLimit = (operationName: string): boolean => {
    if (isLimitExceeded) {
      toast.error(`您的Token使用配额已耗尽，无法使用${operationName}`, {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return false;
    }

    if (checkLimit(500)) { // 预估最小token消耗
      toast.error(`您的Token配额即将耗尽，无法进行${operationName}操作`, {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return false;
    }

    return true;
  };

  // 获取认证token的通用函数
  const getAuthToken = (): string | null => {
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const tokenStr = localStorage.getItem(`sb-${projectId}-auth-token`);
      if (tokenStr) {
        const tokenData = JSON.parse(tokenStr);
        return tokenData.access_token;
      }
      throw new Error('认证令牌未找到');
    } catch (error) {
      console.error("获取认证令牌失败:", error);
      return null;
    }
  };

  // 发送调试事件 - 使用统一的 aiDebugLogger
  const sendDebugEvent = (aiFunction: string, systemPrompt: string, contexts: any[], userPrompt: string, requestBody: any) => {
    if (settings?.isDebugMode) {
      logAiCall({
        aiFunction,
        systemPrompt,
        contexts,
        userPrompt,
        requestBody
      });
    }
  };

  const generateSummary = async (novelId: string, contexts: any[] = []): Promise<string> => {
    if (!user) {
      toast.error('请先登录');
      return '';
    }

    // 检查token限制
    if (!checkTokenLimit('摘要生成')) {
      return '';
    }

    console.log('开始生成摘要，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsSummaryProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      // 获取所有章节内容
      const allChaptersContent = getAllChaptersContent(novel);
      
      if (!allChaptersContent.trim()) {
        throw new Error('小说暂无章节内容，无法生成摘要');
      }

      // 获取认证token
      const authToken = getAuthToken();
      if (!authToken) {
        throw new Error('认证令牌获取失败，请重新登录');
      }

      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/zhaiyao_ai`;

      // 创建请求头，参考其他成功的AI调用方式
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);

      console.log('调用摘要AI函数:', {
        novelId,
        userId: user.id,
        contentLength: allChaptersContent.length,
        chaptersCount: novel.chapters.length,
        apiUrl
      });

      // 构建上下文内容
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
      }

      // 构建上下文数据
      const contextData = {
        '被摘要内容': allChaptersContent,
        '小说内容': novel.summary || '',
        ...(contextContent && { '额外上下文': contextContent })
      };

      // 格式化提示词
      const formattedPrompt = formatPrompt(
        'summary',
        settings?.summaryPrompt || '',
        contextData,
        `请为以下小说内容生成摘要`
      );

      const requestData = {
        content: allChaptersContent,
        lastSummary: novel.summary || '',
        userId: user.id,
        summaryPrompt: settings?.summaryPrompt,
        summaryContext: settings?.summaryContext,
        systemPrompt: settings?.systemPrompts?.summary, // 传递系统提示词
        additionalContext: contextContent,
        formattedPrompt: settings?.isDebugMode ? formattedPrompt : undefined
      };

      // 发送调试事件 - 使用开发者面板中的系统提示词
      sendDebugEvent(
        'zhaiyao',
        settings?.systemPrompts?.summary || '',
        Object.entries(contextData).map(([key, value]) => ({ label: key as any, content: String(value) })),
        `请为以下小说内容生成摘要`,
        requestData
      );

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestData)
      });

      console.log('摘要AI响应状态:', response.status, response.statusText);

      if (!response.ok) {
        let errorMessage = '生成摘要失败';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          console.error('摘要AI错误响应数据:', errorData);
        } catch (e) {
          const text = await response.text();
          errorMessage = text || errorMessage;
          console.error('无法解析摘要AI错误响应:', e, '原始响应:', text);
        }
        
        if (response.status === 404) {
          errorMessage = '摘要AI边缘函数未找到，请确认服务已部署';
        } else if (response.status === 401 || response.status === 403) {
          errorMessage = '认证失败，请重新登录';
        }
        
        throw new Error(errorMessage);
      }

      const data: APIResponse = await response.json();

      if (data.summary) {
        // 使用传入的更新函数来更新摘要
        updateNovelSummary(novelId, data.summary);
        
        toast.success('摘要生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        return data.summary;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      throw new Error('未收到有效的摘要内容');
    } catch (error) {
      console.error('生成摘要失败:', error);
      toast.error(`生成摘要失败: ${error.message}`);
    } finally {
      setIsSummaryProcessing(false);
    }
    
    return '';
  };

  const generateNextChapter = async (novelId: string, prompt: string, contexts: any[] = []): Promise<string> => {
    if (!user) {
      toast.error('请先登录');
      return '';
    }

    if (!prompt.trim()) {
      toast.warning('请输入写作提示');
      return '';
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('writing')) {
      return '';
    }

    // 检查token限制
    if (!checkTokenLimit('章节生成')) {
      return '';
    }

    console.log('开始生成章节，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsWritingProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      // 获取认证token
      const authToken = getAuthToken();
      if (!authToken) {
        throw new Error('认证令牌获取失败，请重新登录');
      }

      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);

      console.log('调用写作AI函数:', {
        prompt: prompt.substring(0, 50) + '...',
        summary: novel.summary ? novel.summary.substring(0, 50) + '...' : '无摘要',
        lastChapter: getLastChapterContent(novel) ? 'yes' : 'no',
        userId: user.id
      });

      // 构建上下文内容
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
      }

      // 构建上下文数据
      const contextData = {
        '小说内容': novel.summary || '',
        '章纲': getLastChapterContent(novel),
        ...(contextContent && { '额外上下文': contextContent })
      };

      // 格式化提示词
      const formattedPrompt = formatPrompt(
        'writing',
        settings?.writingPrompt || '',
        contextData,
        prompt
      );

      const requestData = {
        prompt,
        summary: novel.summary,
        lastChapter: getLastChapterContent(novel),
        userId: user.id,
        writingPrompt: settings?.writingPrompt,
        writingContext: settings?.writingContext,
        systemPrompt: settings?.systemPrompts?.writing, // 传递系统提示词
        additionalContext: contextContent,
        formattedPrompt: settings?.isDebugMode ? formattedPrompt : undefined
      };

      // 发送调试事件 - 使用开发者面板中的系统提示词
      sendDebugEvent(
        'xiaoshuochuangzuo',
        settings?.systemPrompts?.writing || '',
        Object.entries(contextData).map(([key, value]) => ({ label: key as any, content: String(value) })),
        prompt,
        requestData
      );

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestData)
      });

      console.log('写作AI响应状态:', response.status);

      if (!response.ok) {
        let errorMessage = '生成章节内容失败';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data: APIResponse = await response.json();

      if (data.content) {
        console.log('章节内容生成成功，字符数:', data.content.length);
        toast.success('章节内容生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        return data.content;
      }

      if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('生成章节内容失败:', error);
      toast.error(`生成章节内容失败: ${error.message}`);
    } finally {
      setIsWritingProcessing(false);
    }
    
    return '';
  };

  const generateTagDimensions = async (prompt: string, contexts: any[] = []): Promise<string[]> => {
    if (!user) {
      toast.error('请先登录');
      return [];
    }

    if (!prompt.trim()) {
      toast.warning('请输入标签生成提示');
      return [];
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('tags')) {
      return [];
    }

    // 检查token限制
    if (!checkTokenLimit('标签维度生成')) {
      return [];
    }

    console.log('开始生成标签维度，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsTagsProcessing(true);
    
    try {
      // 获取认证token
      const authToken = getAuthToken();
      if (!authToken) {
        throw new Error('认证令牌获取失败，请重新登录');
      }

      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/tags-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);

      // 构建上下文内容
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
      }

      console.log('调用标签AI函数:', {
        prompt: prompt.substring(0, 50) + '...',
        userId: user.id,
        contextsCount: contexts?.length || 0
      });

      // 构建上下文数据
      const contextData = {
        ...(contextContent && { '额外上下文': contextContent })
      };

      // 格式化提示词
      const formattedPrompt = formatPrompt(
        'tags',
        settings?.tagsPrompt || '',
        contextData,
        prompt
      );

      const requestData = {
        prompt,
        userId: user.id,
        tagsPrompt: settings?.tagsPrompt,
        tagsContext: settings?.tagsContext,
        systemPrompt: settings?.systemPrompts?.tags, // 传递系统提示词
        additionalContext: contextContent,
        formattedPrompt: settings?.isDebugMode ? formattedPrompt : undefined
      };

      // 发送调试事件 - 使用开发者面板中的系统提示词
      sendDebugEvent(
        'tags',
        settings?.systemPrompts?.tags || '',
        Object.entries(contextData).map(([key, value]) => ({ label: key as any, content: String(value) })),
        prompt,
        requestData
      );

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestData)
      });

      console.log('标签AI响应状态:', response.status);

      if (!response.ok) {
        let errorMessage = '生成标签维度失败';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          const errorText = await response.text();
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data: APIResponse = await response.json();

      if (data.tags && Array.isArray(data.tags)) {
        console.log('标签维度生成成功，数量:', data.tags.length);
        toast.success('标签维度生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        return data.tags;
      }

      if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('生成标签维度失败:', error);
      toast.error(`生成标签维度失败: ${error.message}`);
    } finally {
      setIsTagsProcessing(false);
    }
    
    return [];
  };

  return {
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  };
}