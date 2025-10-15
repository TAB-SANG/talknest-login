import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { DetailedOutlineConfig } from '@/components/v2/novel/DetailedOutlineConfigDialog';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const useDetailedOutlineGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [config, setConfig] = useState<DetailedOutlineConfig | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);

  const openConfigDialog = () => {
    setIsConfigDialogOpen(true);
    setGeneratedOutline('');
    setConversationHistory([]);
  };

  const closeConfigDialog = () => {
    setIsConfigDialogOpen(false);
  };

  const confirmConfig = (dialogConfig: DetailedOutlineConfig) => {
    setConfig(dialogConfig);
    setIsConfigDialogOpen(false);
    setIsGenerateDialogOpen(true);
  };

  const startGeneration = async (customPrompt: string) => {
    if (!config) {
      toast.error('配置信息丢失');
      return;
    }

    setIsGenerating(true);
    
    try {
      let contextContent = '';
      if (config.contexts && config.contexts.length > 0) {
        contextContent = config.contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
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
          outlineContent: config.outlineContent,
          totalChapters: config.totalChapters,
          totalWords: config.totalWords,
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

  const continueConversation = async (message: string) => {
    if (!config) {
      toast.error('配置信息丢失');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);
    setIsGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: message,
          conversationHistory: [...conversationHistory, userMessage].map(msg => ({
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

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
    setConfig(null);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    isConfigDialogOpen,
    generatedOutline,
    config,
    conversationHistory,
    openConfigDialog,
    closeConfigDialog,
    confirmConfig,
    startGeneration,
    continueConversation,
    closeGenerateDialog,
  };
};
