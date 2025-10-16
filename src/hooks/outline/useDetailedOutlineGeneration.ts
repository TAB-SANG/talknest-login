import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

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
  description?: string;
  content?: string;
}

export const useDetailedOutlineGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [totalChapters, setTotalChapters] = useState(1000);
  const [totalWords, setTotalWords] = useState(1000000);

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setConversationHistory([]);
    setTotalChapters(1000);
    setTotalWords(1000000);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
  };

  const startGeneration = async (customPrompt: string, contexts: ContextItem[]) => {
    setIsGenerating(true);
    
    try {
      // 从contexts中提取大纲内容
      const outlineContext = contexts.find(ctx => ctx.type === 'outline');
      const outlineContent = outlineContext?.content || '';

      // 构建其他上下文
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts
          .filter(ctx => ctx.type !== 'outline')
          .map(ctx => `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`)
          .join('\n');
      }

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: customPrompt,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          customPrompt,
          outlineContent,
          totalChapters,
          totalWords,
          additionalContext: contextContent,
        }
      });

      if (error) throw error;

      const outline = data.content || '';
      
      if (outline) {
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: outline,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        setGeneratedOutline(outline);
        toast.success('细纲生成成功');
      }
    } catch (error) {
      console.error('生成细纲失败:', error);
      toast.error('生成细纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const continueConversation = async (message: string, history: Message[]) => {
    setIsGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: message,
          conversationHistory: history.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
        }
      });

      if (error) throw error;

      const content = data.content || '';
      
      if (content) {
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: content,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        setGeneratedOutline(content);
        toast.success('回复生成成功');
      }
    } catch (error) {
      console.error('继续对话失败:', error);
      toast.error('继续对话失败');
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    conversationHistory,
    totalChapters,
    totalWords,
    setTotalChapters,
    setTotalWords,
    openGenerateDialog,
    closeGenerateDialog,
    startGeneration,
    continueConversation,
  };
};
