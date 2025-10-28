import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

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
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [totalChapters, setTotalChapters] = useState(1000);
  const [totalNovelWords, setTotalNovelWords] = useState(1000000);
  
  // 固定的细纲生成策略
  const OUTLINE_TOTAL_WORDS = 20000; // 细纲固定2万字
  const WORDS_PER_SEGMENT = 2000; // 固定每段2000字

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setConversationHistory([]);
    setTotalChapters(1000);
    setTotalNovelWords(1000000);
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

      // 构建完整的提示内容
      let fullPrompt = customPrompt;
      if (outlineContent) {
        fullPrompt += `\n\n## 大纲内容\n${outlineContent}`;
      }
      fullPrompt += `\n\n## 生成要求\n期望小说总章节数: ${totalChapters}\n期望小说总字数: ${totalNovelWords}\n细纲总字数: ${OUTLINE_TOTAL_WORDS}\n每段字数: ${WORDS_PER_SEGMENT}`;

      // 构建上下文数组
      const contextsArray = [];
      if (contextContent) {
        contextsArray.push({
          type: 'additional_context',
          content: contextContent
        });
      }

      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: fullPrompt,
          contexts: contextsArray,
          userId: user?.id,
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
          contexts: history.map(msg => ({
            type: msg.role,
            content: msg.content
          })),
          userId: user?.id,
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
    totalNovelWords,
    setTotalChapters,
    setTotalNovelWords,
    openGenerateDialog,
    closeGenerateDialog,
    startGeneration,
    continueConversation,
  };
};
