import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ContextItem {
  id: string;
  type: string;
  name: string;
  content?: string;
}

export const useImitationGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [apiKey, setApiKey] = useState<string>('');
  const [wordsPerChapter, setWordsPerChapter] = useState(2000); // 1000-4000
  const [totalChapters, setTotalChapters] = useState(10); // 1-100章

  const openGenerateDialog = () => {
    setConversationHistory([]);
    setIsGenerateDialogOpen(true);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setConversationHistory([]);
  };

  const checkApiKey = async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('fangxie_ai', {
        body: { checkApiKey: true }
      });

      if (error) {
        console.error('检查API密钥失败:', error);
        return false;
      }

      return data?.hasApiKey || false;
    } catch (error) {
      console.error('检查API密钥时出错:', error);
      return false;
    }
  };

  const generateImitation = async (
    prompt: string,
    contexts?: ContextItem[]
  ): Promise<string> => {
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
        type: ctx.type,
        content: ctx.content || ''
      })) || [];

      const { data, error } = await supabase.functions.invoke('fangxie_ai', {
        body: {
          prompt,
          contexts: formattedContexts,
          userId: user?.id,
          wordsPerChapter,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      if (error) {
        console.error('AI生成失败:', error);
        throw new Error(error.message || 'AI生成失败');
      }

      if (!data?.content) {
        throw new Error('未收到生成结果');
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);

      return data.content;
    } catch (error: any) {
      console.error('生成仿写时出错:', error);
      toast.error(error.message || '生成失败');
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const continueConversation = async (message: string) => {
    await generateImitation(message);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    wordsPerChapter,
    totalChapters,
    setWordsPerChapter,
    setTotalChapters,
    openGenerateDialog,
    closeGenerateDialog,
    generateImitation,
    continueConversation,
    checkApiKey,
    apiKey,
    setApiKey
  };
};
