import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function useSimpleChapterOutlineGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const { user } = useAuth();
  const abortControllerRef = useRef<AbortController | null>(null);

  const triggerAIComplete = () => {
    window.dispatchEvent(new CustomEvent('ai-operation-complete'));
  };

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setIsMinimized(false);
    setConversationHistory([]);
  };

  const generateOutline = async (customPrompt: string, contexts: any[], wordsPerChapter: number = 200) => {
    setIsGenerating(true);
    abortControllerRef.current = new AbortController();
    
    // 添加用户消息到对话历史
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: customPrompt,
      timestamp: new Date()
    };
    setConversationHistory([userMessage]);
    
    try {
      // 构建 prompt - 直接使用用户输入的提示词
      let fullPrompt = customPrompt;

      // 添加上下文
      const contextsData = contexts.map(ctx => ({
        type: ctx.type,
        content: ctx.content,
        name: ctx.name
      }));

      console.log('开始生成章纲:', {
        prompt: fullPrompt,
        contexts: contextsData,
        userId: user?.id,
        wordsPerChapter
      });

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'zhanggang',
        systemPrompt: getSystemPrompt('zhanggang', { wordsPerChapter }),
        userPrompt: fullPrompt,
        contexts: contextsData,
        requestBody: {
          prompt: fullPrompt,
          contexts: contextsData,
          userId: user?.id,
          wordsPerChapter
        }
      });

      // 调用 Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('zhanggang_ai', {
        body: {
          prompt: fullPrompt,
          contexts: contextsData,
          userId: user?.id,
          wordsPerChapter
        }
      });

      if (error) {
        console.error('章纲生成失败:', error);
        toast.error(`生成章纲失败: ${error.message}`);
        setIsGenerating(false);
        return;
      }

      if (!data || !data.content) {
        console.error('API 返回数据为空');
        toast.error('生成章纲失败: 返回数据为空');
        setIsGenerating(false);
        return;
      }

      console.log('章纲生成成功');
      setGeneratedOutline(data.content);
      toast.success('章纲生成成功');
      
      // 添加AI回复到对话历史
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);
      
      // 触发AI完成事件
      triggerAIComplete();
      
      // 派发章纲生成完成事件
      window.dispatchEvent(new CustomEvent('chapter-outline-generation-complete', {
        detail: { content: data.content }
      }));
      
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('章纲生成已被用户终止');
        toast.info('已终止生成');
        return;
      }
      
      console.error('生成章纲失败:', error);
      
      // 更详细的错误信息
      let errorMessage = '生成章纲时发生错误';
      if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const continueConversation = async (message: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();
    try {
      logAiCall({
        aiFunction: 'zhanggang',
        systemPrompt: getSystemPrompt('zhanggang', { wordsPerChapter: 200 }),
        userPrompt: message,
        contexts: conversationHistory.map(m => ({
          type: `对话-${m.role}`,
          content: m.content
        })),
        requestBody: {
          prompt: message,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          })),
          userId: user?.id
        }
      });

      const { data, error } = await supabase.functions.invoke('zhanggang_ai', {
        body: {
          prompt: message,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          })),
          userId: user?.id
        }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);
      setGeneratedOutline(data.content);
      toast.success('回复生成成功');
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('对话已被用户终止');
        toast.info('已终止生成');
        return;
      }
      toast.error(error.message || '继续对话失败');
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setIsMinimized(false);
    setConversationHistory([]);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  const abortGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    isMinimized,
    openGenerateDialog,
    generateOutline,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline,
    minimizeDialog,
    restoreDialog,
    conversationHistory,
    continueConversation,
    abortGeneration,
  };
}
