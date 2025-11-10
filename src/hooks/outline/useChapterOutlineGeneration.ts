import { useState, useCallback, useRef } from 'react';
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

export interface ChapterOutlineProgress {
  current: number;
  total: number;
  status: 'idle' | 'generating' | 'success' | 'error';
  generatedContents: string[];
}

export function useChapterOutlineGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [totalChapters, setTotalChapters] = useState(0);
  const [progress, setProgress] = useState<ChapterOutlineProgress>({
    current: 0,
    total: 0,
    status: 'idle',
    generatedContents: []
  });
  const [isMinimized, setIsMinimized] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const { user } = useAuth();
  
  // 用于终止生成的标志
  const shouldAbortRef = useRef(false);

  const triggerAIComplete = () => {
    window.dispatchEvent(new CustomEvent('ai-operation-complete'));
  };

  const openConfigDialog = () => {
    setIsConfigDialogOpen(true);
  };

  const closeConfigDialog = () => {
    setIsConfigDialogOpen(false);
  };

  const startGeneration = useCallback((chapters: number, outlineContent: string) => {
    setTotalChapters(chapters);
    setIsConfigDialogOpen(false);
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setProgress({
      current: 0,
      total: chapters,
      status: 'idle',
      generatedContents: []
    });

    generateAllChapters(chapters, outlineContent);
  }, []);

  const generateSingleChapter = async (
    chapterNumber: number,
    totalChapters: number,
    outlineContent: string
  ): Promise<string> => {
    const customPrompt = `请为小说的第${chapterNumber}章生成详细的章纲。`;

    const contexts = [
      {
        type: '完整大纲',
        content: outlineContent,
        name: '大纲'
      }
    ];

    console.log(`生成章纲 ${chapterNumber}/${totalChapters}`);

    // 记录AI调用日志
    logAiCall({
      aiFunction: 'zhanggang',
      systemPrompt: getSystemPrompt('zhanggang', { wordsPerChapter: 200 }),
      userPrompt: customPrompt,
      contexts: contexts,
      requestBody: {
        prompt: customPrompt,
        contexts,
        userId: user?.id,
        batchInfo: {
          current: chapterNumber,
          total: totalChapters
        }
      }
    });

    const { data, error } = await supabase.functions.invoke('zhanggang_ai', {
      body: {
        prompt: customPrompt,
        contexts,
        userId: user?.id,
        batchInfo: {
          current: chapterNumber,
          total: totalChapters
        }
      }
    });

    if (error) {
      throw new Error(`生成失败: ${error.message}`);
    }

    if (!data || !data.content) {
      throw new Error('返回数据为空');
    }

    return data.content;
  };

  const generateAllChapters = async (
    chapters: number,
    outlineContent: string
  ) => {
    shouldAbortRef.current = false; // 重置终止标志
    setIsGenerating(true);
    setProgress(prev => ({ ...prev, status: 'generating' }));

    const generatedContents: string[] = [];

    try {
      for (let i = 1; i <= chapters; i++) {
        // 检查是否需要终止
        if (shouldAbortRef.current) {
          console.log('章纲生成已被用户终止');
          toast.info('已终止章纲生成');
          break;
        }
        setProgress({
          current: i,
          total: chapters,
          status: 'generating',
          generatedContents: [...generatedContents]
        });

        const content = await generateSingleChapter(i, chapters, outlineContent);
        generatedContents.push(content);

        const fullContent = generatedContents.map((c, idx) => 
          `【第${idx + 1}章】\n\n${c}`
        ).join('\n\n---\n\n');
        
        setGeneratedOutline(fullContent);

        console.log(`完成章纲 ${i}/${chapters}`);
      }

      setProgress(prev => ({ 
        ...prev, 
        status: 'success',
        generatedContents 
      }));

      toast.success(`章纲生成完成，共${chapters}章`);
      triggerAIComplete();

      const finalContent = generatedContents.map((c, idx) => 
        `【第${idx + 1}章】\n\n${c}`
      ).join('\n\n---\n\n');

      // 添加到对话历史
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: `生成${chapters}章章纲`,
        timestamp: new Date()
      };
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: finalContent,
        timestamp: new Date()
      };
      setConversationHistory([userMessage, assistantMessage]);

      window.dispatchEvent(new CustomEvent('chapter-outline-generation-complete', {
        detail: { content: finalContent }
      }));

    } catch (error: any) {
      console.error('生成章纲失败:', error);
      setProgress(prev => ({ ...prev, status: 'error' }));
      toast.error(error.message || '生成章纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const resumeGeneration = useCallback(async (
    startChapter: number,
    outlineContent: string
  ) => {
    if (totalChapters === 0) {
      toast.error('配置信息丢失，请重新配置');
      return;
    }

    setIsGenerating(true);
    setProgress(prev => ({ ...prev, status: 'generating' }));

    const generatedContents = [...progress.generatedContents];

    try {
      for (let i = startChapter; i <= totalChapters; i++) {
        // 检查是否需要终止
        if (shouldAbortRef.current) {
          console.log('章纲续传已被用户终止');
          toast.info('已终止章纲续传');
          break;
        }
        setProgress({
          current: i,
          total: totalChapters,
          status: 'generating',
          generatedContents: [...generatedContents]
        });

        const content = await generateSingleChapter(i, totalChapters, outlineContent);
        generatedContents.push(content);

        const fullContent = generatedContents.map((c, idx) => 
          `【第${idx + 1}章】\n\n${c}`
        ).join('\n\n---\n\n');
        
        setGeneratedOutline(fullContent);
      }

      setProgress(prev => ({ 
        ...prev, 
        status: 'success',
        generatedContents 
      }));

      toast.success('章纲续传完成');
      triggerAIComplete();

    } catch (error: any) {
      console.error('续传失败:', error);
      setProgress(prev => ({ ...prev, status: 'error' }));
      toast.error(error.message || '续传失败');
    } finally {
      setIsGenerating(false);
    }
  }, [totalChapters, progress]);

  const continueConversation = async (message: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);

    setIsGenerating(true);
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
      toast.error(error.message || '继续对话失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setIsMinimized(false);
    setConversationHistory([]);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setProgress({
      current: 0,
      total: 0,
      status: 'idle',
      generatedContents: []
    });
    setIsMinimized(false);
    setConversationHistory([]);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  // 终止生成
  const abortGeneration = () => {
    shouldAbortRef.current = true;
    setIsGenerating(false);
    toast.info('已终止章纲生成');
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    isConfigDialogOpen,
    generatedOutline,
    totalChapters,
    progress,
    isMinimized,
    openConfigDialog,
    closeConfigDialog,
    startGeneration,
    resumeGeneration,
    openGenerateDialog,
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
