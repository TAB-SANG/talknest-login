
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const useOutlineGeneration = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  
  // AbortController用于取消请求
  const abortControllerRef = useRef<AbortController | null>(null);

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('大纲生成完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 打开生成大纲对话框
  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setConversationHistory([]);
    setIsMinimized(false);
  };

  // 生成大纲（首次生成）
  const generateOutline = async (customPrompt: string = '', contexts: any[] = []) => {
    // 添加用户消息到对话历史
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: customPrompt,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);
    if (!customPrompt.trim()) {
      toast.warning('请输入大纲要求');
      return;
    }

    // 检查token限制
    if (isLimitExceeded) {
      toast.error('您的Token使用配额已耗尽，无法生成大纲', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    if (checkLimit(1000)) { // 预估大纲生成token消耗
      toast.error('您的Token配额即将耗尽，无法进行大纲生成操作', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    console.log('开始生成大纲，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    // 创建新的AbortController
    abortControllerRef.current = new AbortController();
    
    setIsGenerating(true);
    
    try {
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/dagang_ai`;
      
      // 构建上下文内容
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
      }

      console.log("调用大纲AI函数，URL:", apiUrl);
      console.log("请求负载:", {
        customPromptLength: customPrompt.length,
        customPromptPreview: customPrompt.substring(0, 50) + "...",
        userId: user?.id || "未登录",
        outlinePromptProvided: !!settings?.outlinePrompt,
        outlineContextProvided: !!settings?.outlineContext,
        contextsCount: contexts?.length || 0,
        contextContentLength: contextContent.length
      });

      // 记录AI调用日志
      const systemPrompt = getSystemPrompt('dagang');
      const logContexts = [
        { type: '大纲提示词', content: settings?.outlinePrompt || '' },
        { type: '大纲上下文', content: settings?.outlineContext || '' },
        ...contexts.map((ctx: any) => ({
          type: ctx.type || ctx.name || '上下文',
          content: ctx.content || ''
        }))
      ];
      
      logAiCall({
        aiFunction: 'dagang',
        systemPrompt,
        contexts: logContexts,
        userPrompt: customPrompt,
        requestBody: {
          prompt: customPrompt,
          contexts: contextContent,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext
        }
      });

      // 获取认证令牌
      let authToken = null;
      
      try {
        // 尝试从localStorage获取令牌
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
          console.log("成功从localStorage获取认证令牌");
        } else {
          console.warn("localStorage中未找到认证令牌");
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }
      
      if (!authToken) {
        console.warn("未找到有效的认证令牌，尝试继续请求");
      }
      
      console.log("准备调用边缘函数，认证令牌状态:", authToken ? "有效" : "无效");

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'dagang',
        systemPrompt: settings?.outlinePrompt,
        userPrompt: customPrompt,
        contexts: contexts?.length ? contexts.map(ctx => ({
          type: ctx.type,
          name: ctx.name,
          content: ctx.content
        })) : [],
        requestBody: {
          customPrompt,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext,
          additionalContext: contextContent
        }
      });

      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      if (authToken) {
        headers.append('Authorization', `Bearer ${authToken}`);
      }

      // 发送请求到边缘函数
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customPrompt,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext,
          systemPrompt: settings?.systemPrompts?.outline, // 传递系统提示词
          additionalContext: contextContent
        }),
        signal: abortControllerRef.current?.signal // 添加取消信号
      });

      console.log("响应状态:", response.status, response.statusText);
      
      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
          console.error("获取错误响应文本失败:", e);
        }
        
        console.error("错误响应:", errorText);
        
        let errorMessage = '生成大纲失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        // 提供更具体的错误信息
        if (response.status === 401 || response.status === 403) {
          errorMessage = "认证失败，请重新登录";
        } else if (response.status === 404) {
          errorMessage = "边缘函数未找到，请确认服务已部署";
        } else if (response.status === 500) {
          errorMessage = `服务器错误: ${errorMessage}`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const outline = data.content || '';
      
      if (outline) {
        // 添加AI回复到对话历史
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: outline,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        
        console.log('大纲生成成功，内容长度:', outline.length);
        toast.success('大纲生成成功');
        triggerAIComplete();
      } else {
        toast.warning('大纲生成完成，但内容为空');
      }
    } catch (error) {
      // 忽略取消请求的错误
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('大纲生成已被用户终止');
        return;
      }
      
      console.error('生成大纲失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`生成大纲失败: ${errorMessage}`);
      
      // 如果错误中包含API密钥相关信息，给出更明确的提示
      if (errorMessage.includes('DeepSeek API') || errorMessage.includes('not configured')) {
        toast.error('DeepSeek API密钥未设置或无效，请检查Supabase Edge Function配置', {
          duration: 6000
        });
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // 继续对话
  const continueConversation = async (message: string, history: Message[]) => {
    if (!message.trim()) {
      toast.warning('请输入消息内容');
      return;
    }

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);

    if (isLimitExceeded || checkLimit(1000)) {
      toast.error('您的Token配额不足，无法继续对话');
      return;
    }

    // 创建新的AbortController
    abortControllerRef.current = new AbortController();
    
    setIsGenerating(true);
    
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/dagang_ai`;
      
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      if (authToken) {
        headers.append('Authorization', `Bearer ${authToken}`);
      }

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'dagang',
        userPrompt: message,
        contexts: [...history, userMessage].map(msg => ({
          type: `对话-${msg.role}`,
          content: msg.content
        })),
        requestBody: {
          prompt: message,
          conversationHistory: [...history, userMessage].map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          userId: user?.id
        }
      });

      // 发送请求，包含对话历史
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt: message,
          conversationHistory: [...history, userMessage].map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          userId: user?.id,
        }),
        signal: abortControllerRef.current?.signal // 添加取消信号
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = '继续对话失败';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const content = data.content || '';
      
      if (content) {
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: content,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        
        toast.success('回复生成成功');
        triggerAIComplete();
      } else {
        toast.warning('生成完成，但内容为空');
      }
    } catch (error) {
      // 忽略取消请求的错误
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('对话已被用户终止');
        return;
      }
      
      console.error('继续对话失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`继续对话失败: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // 关闭对话框
  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
    setIsMinimized(false);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  // 终止生成
  const abortGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
      toast.info('已终止大纲生成');
    }
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    conversationHistory,
    isMinimized,
    openGenerateDialog,
    generateOutline,
    continueConversation,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
  };
};
