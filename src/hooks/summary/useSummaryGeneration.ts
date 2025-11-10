import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChapterSummary {
  chapterIndex: number;
  chapterTitle: string;
  summary: string;
}

export function useSummaryGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaries, setSummaries] = useState<ChapterSummary[]>([]);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const { user } = useAuth();
  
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

  const generateChapterSummary = async (
    chapterIndex: number,
    chapterTitle: string,
    chapterContent: string
  ): Promise<string> => {
    setIsGenerating(true);
    try {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: chapterContent,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      const promptText = `请为以下章节生成简洁的摘要（100-300字）：\n\n章节标题：${chapterTitle}\n\n章节内容：\n${chapterContent}`;

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'zhaiyao',
        systemPrompt: getSystemPrompt('zhaiyao'),
        userPrompt: promptText,
        contexts: conversationHistory.map(m => ({
          type: `对话-${m.role}`,
          content: m.content
        })),
        requestBody: {
          prompt: promptText,
          userId: user?.id,
          chapterInfo: {
            index: chapterIndex,
            title: chapterTitle
          },
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      const { data, error } = await supabase.functions.invoke('zhaiyao_ai', {
        body: {
          prompt: `请为以下章节生成简洁的摘要（100-300字）：\n\n章节标题：${chapterTitle}\n\n章节内容：\n${chapterContent}`,
          userId: user?.id,
          chapterInfo: {
            index: chapterIndex,
            title: chapterTitle
          },
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      if (error) {
        throw new Error(`生成摘要失败: ${error.message}`);
      }

      if (!data || !data.content) {
        throw new Error('返回数据为空');
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);

      return data.content;
    } finally {
      setIsGenerating(false);
    }
  };

  const continueConversation = async (message: string) => {
    setIsGenerating(true);
    try {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: message,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'zhaiyao',
        systemPrompt: getSystemPrompt('zhaiyao'),
        userPrompt: message,
        contexts: conversationHistory.map(m => ({
          type: `对话-${m.role}`,
          content: m.content
        })),
        requestBody: {
          prompt: message,
          userId: user?.id,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      const { data, error } = await supabase.functions.invoke('zhaiyao_ai', {
        body: {
          prompt: message,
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
      toast.error(error.message || '生成失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateAllSummaries = async (
    chapters: Array<{ title: string; content: string }>
  ) => {
    setIsGenerating(true);
    setSummaries([]);

    const results: ChapterSummary[] = [];

    try {
      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        
        const summary = await generateChapterSummary(
          i,
          chapter.title,
          chapter.content
        );

        const chapterSummary: ChapterSummary = {
          chapterIndex: i,
          chapterTitle: chapter.title,
          summary
        };

        results.push(chapterSummary);
        setSummaries([...results]);

        console.log(`完成摘要 ${i + 1}/${chapters.length}: ${chapter.title}`);
      }

      toast.success(`成功生成 ${results.length} 个章节摘要`);
      return results;

    } catch (error: any) {
      console.error('生成摘要失败:', error);
      toast.error(error.message || '生成摘要失败');
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const formatSummaries = (summaries: ChapterSummary[]): string => {
    return summaries.map((s, idx) => 
      `【第${idx + 1}章 ${s.chapterTitle}】\n\n${s.summary}`
    ).join('\n\n---\n\n');
  };

  return {
    isGenerating,
    summaries,
    isGenerateDialogOpen,
    conversationHistory,
    isMinimized,
    openGenerateDialog,
    closeGenerateDialog,
    generateChapterSummary,
    generateAllSummaries,
    formatSummaries,
    continueConversation,
    minimizeDialog,
    restoreDialog,
    abortGeneration: () => {
      shouldAbortRef.current = true;
      setIsGenerating(false);
      toast.info('已终止摘要生成');
    },
  };
}
