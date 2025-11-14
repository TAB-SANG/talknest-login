import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';
import { useSettings } from '@/contexts/SettingsContext';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const useMaterialGeneration = () => {
  const { settings } = useSettings();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  
  // 用于终止生成的标志
  const shouldAbortRef = useRef(false);

  const openGenerateDialog = () => {
    setConversationHistory([]);
    setIsGenerateDialogOpen(true);
    setIsMinimized(false);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setConversationHistory([]);
    setIsMinimized(false);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  const generateMaterial = async (prompt: string, contexts?: any[]) => {
    setIsGenerating(true);
    try {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: prompt,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      const { data: { user } } = await supabase.auth.getUser();
      const formattedContexts = contexts?.map(ctx => ({
        type: ctx.type || 'info',
        content: ctx.content || String(ctx)
      })) || [];

      // 记录AI调用日志 - 使用开发者面板中的系统提示词
      const systemPrompt = settings?.systemPrompts?.writing || getSystemPrompt('sucai');
      logAiCall({
        aiFunction: 'sucai',
        systemPrompt,
        userPrompt: prompt,
        contexts: formattedContexts,
        requestBody: {
          prompt,
          contexts: formattedContexts,
          userId: user?.id,
          systemPrompt,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      const { data, error } = await supabase.functions.invoke('sucai_ai', {
        body: {
          prompt,
          contexts: formattedContexts,
          userId: user?.id,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('素材生成失败:', error);
      toast.error(error.message || '素材生成失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const continueConversation = async (message: string) => {
    await generateMaterial(message);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    isMinimized,
    openGenerateDialog,
    closeGenerateDialog,
    generateMaterial,
    continueConversation,
    minimizeDialog,
    restoreDialog,
    abortGeneration: () => {
      shouldAbortRef.current = true;
      setIsGenerating(false);
      toast.info('已终止素材生成');
    },
  };
};
