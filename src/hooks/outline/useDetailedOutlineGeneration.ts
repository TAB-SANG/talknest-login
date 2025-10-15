import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { supabase } from '@/integrations/supabase/client';
import { 
  DetailedOutlineConfig, 
  DetailedOutlineProgress,
  calculateDetailedOutlineConfig 
} from '@/types/detailedOutline';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function useDetailedOutlineGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [config, setConfig] = useState<DetailedOutlineConfig | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [progress, setProgress] = useState<DetailedOutlineProgress>({
    current: 0,
    total: 10,
    currentRange: '',
    status: 'idle',
    segmentContents: []
  });
  
  const { user } = useAuth();
  const { settings } = useSettings();

  const triggerAIComplete = () => {
    window.dispatchEvent(new CustomEvent('ai-operation-complete'));
  };

  /**
   * 打开配置对话框
   */
  const openConfigDialog = () => {
    setIsConfigDialogOpen(true);
  };

  /**
   * 关闭配置对话框
   */
  const closeConfigDialog = () => {
    setIsConfigDialogOpen(false);
  };

  /**
   * 配置完成后开始生成
   */
  const startGeneration = useCallback((totalChapters: number, totalWords: number, outlineContent: string) => {
    const newConfig = calculateDetailedOutlineConfig(totalChapters, totalWords);
    setConfig(newConfig);
    setIsConfigDialogOpen(false);
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setProgress({
      current: 0,
      total: 10,
      currentRange: '',
      status: 'idle',
      segmentContents: []
    });

    // 立即开始生成所有10段
    generateAllSegments(newConfig, outlineContent);
  }, []);

  /**
   * 生成单个分段
   */
  const generateSingleSegment = async (
    segmentIndex: number,
    chapterRange: string,
    targetWords: number,
    outlineContent: string
  ): Promise<string> => {
    const customPrompt = `请为小说的【${chapterRange}】生成详细细纲，字数约${targetWords}字。`;

    const contexts = [
      {
        type: '完整大纲',
        content: outlineContent,
        name: '大纲'
      }
    ];

    console.log(`生成细纲分段 ${segmentIndex + 1}/10 - ${chapterRange}`);

    const { data, error } = await supabase.functions.invoke('xigang_ai', {
      body: {
        prompt: customPrompt,
        contexts,
        userId: user?.id,
        batchInfo: {
          current: segmentIndex + 1,
          total: 10,
          chapterRange,
          targetWords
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

  /**
   * 生成所有10段（一次性执行）
   */
  const generateAllSegments = async (
    genConfig: DetailedOutlineConfig,
    outlineContent: string
  ) => {
    setIsGenerating(true);
    setProgress(prev => ({ ...prev, status: 'generating' }));

    const segmentContents: string[] = [];

    try {
      for (let i = 0; i < genConfig.segmentsCount; i++) {
        const chapterRange = genConfig.chapterRanges[i];
        
        setProgress({
          current: i + 1,
          total: genConfig.segmentsCount,
          currentRange: chapterRange,
          status: 'generating',
          segmentContents: [...segmentContents]
        });

        const content = await generateSingleSegment(
          i,
          chapterRange,
          genConfig.wordsPerSegment,
          outlineContent
        );

        segmentContents.push(content);

        // 实时更新已生成内容
        const fullContent = segmentContents.map((c, idx) => 
          `【${genConfig.chapterRanges[idx]}】\n\n${c}`
        ).join('\n\n---\n\n');
        
        setGeneratedOutline(fullContent);

        console.log(`完成分段 ${i + 1}/${genConfig.segmentsCount}: ${chapterRange}`);
      }

      setProgress(prev => ({ 
        ...prev, 
        status: 'success',
        segmentContents 
      }));

      toast.success('细纲生成完成，共10段');
      triggerAIComplete();

      // 派发细纲生成完成事件
      const finalContent = segmentContents.map((c, idx) => 
        `【${genConfig.chapterRanges[idx]}】\n\n${c}`
      ).join('\n\n---\n\n');

      window.dispatchEvent(new CustomEvent('detailed-outline-generation-complete', {
        detail: { content: finalContent }
      }));

    } catch (error: any) {
      console.error('生成细纲失败:', error);
      setProgress(prev => ({ ...prev, status: 'error' }));
      toast.error(error.message || '生成细纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * 支持断点续传（从指定分段继续生成）
   */
  const resumeGeneration = useCallback(async (
    startSegmentIndex: number,
    outlineContent: string
  ) => {
    if (!config) {
      toast.error('配置信息丢失，请重新配置');
      return;
    }

    setIsGenerating(true);
    setProgress(prev => ({ ...prev, status: 'generating' }));

    const segmentContents = [...progress.segmentContents];

    try {
      for (let i = startSegmentIndex; i < config.segmentsCount; i++) {
        const chapterRange = config.chapterRanges[i];
        
        setProgress({
          current: i + 1,
          total: config.segmentsCount,
          currentRange: chapterRange,
          status: 'generating',
          segmentContents: [...segmentContents]
        });

        const content = await generateSingleSegment(
          i,
          chapterRange,
          config.wordsPerSegment,
          outlineContent
        );

        segmentContents.push(content);

        // 实时更新
        const fullContent = segmentContents.map((c, idx) => 
          `【${config.chapterRanges[idx]}】\n\n${c}`
        ).join('\n\n---\n\n');
        
        setGeneratedOutline(fullContent);
      }

      setProgress(prev => ({ 
        ...prev, 
        status: 'success',
        segmentContents 
      }));

      toast.success('细纲续传完成');
      triggerAIComplete();

    } catch (error: any) {
      console.error('续传失败:', error);
      setProgress(prev => ({ ...prev, status: 'error' }));
      toast.error(error.message || '续传失败');
    } finally {
      setIsGenerating(false);
    }
  }, [config, progress]);

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
    setProgress({
      current: 0,
      total: 10,
      currentRange: '',
      status: 'idle',
      segmentContents: []
    });
  };

  const continueConversation = useCallback(async (message: string) => {
    setIsGenerating(true);
    setConversationHistory(prev => [...prev, { role: 'user', content: message }]);

    try {
      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          conversationHistory: [...conversationHistory, { role: 'user', content: message }],
          userId: user?.id,
        }
      });

      if (error) throw error;
      if (!data?.content) throw new Error('返回数据为空');

      const assistantMessage = { role: 'assistant' as const, content: data.content };
      setConversationHistory(prev => [...prev, assistantMessage]);
      setGeneratedOutline(data.content);
      
      toast.success('对话继续成功');
      triggerAIComplete();
    } catch (error: any) {
      console.error('继续对话失败:', error);
      toast.error(error.message || '继续对话失败');
    } finally {
      setIsGenerating(false);
    }
  }, [conversationHistory, user?.id]);

  return {
    isGenerating,
    isGenerateDialogOpen,
    isConfigDialogOpen,
    generatedOutline,
    config,
    progress,
    conversationHistory,
    openConfigDialog,
    closeConfigDialog,
    startGeneration,
    resumeGeneration,
    continueConversation,
    openGenerateDialog,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline,
  };
}
