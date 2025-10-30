import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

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
  const [totalChapters, setTotalChapters] = useState(100); // 默认100章
  const [wordsPerChapter, setWordsPerChapter] = useState(200); // 默认200字/章（100-300）
  const [chaptersPerBatch] = useState(10); // 固定每批10章
  const [progress, setProgress] = useState<ChapterOutlineProgress>({
    current: 0,
    total: 0,
    status: 'idle',
    generatedContents: []
  });
  const { user } = useAuth();

  const triggerAIComplete = () => {
    window.dispatchEvent(new CustomEvent('ai-operation-complete'));
  };

  const openConfigDialog = () => {
    setIsConfigDialogOpen(true);
  };

  const closeConfigDialog = () => {
    setIsConfigDialogOpen(false);
  };

  const generateBatch = async (
    batchNum: number,
    totalBatches: number,
    outlineContent: string
  ): Promise<string> => {
    const startChapter = (batchNum - 1) * chaptersPerBatch + 1;
    const endChapter = Math.min(batchNum * chaptersPerBatch, totalChapters);
    
    const customPrompt = `请为小说的第${startChapter}-${endChapter}章生成详细的章纲（共${endChapter - startChapter + 1}章）。`;

    const contexts = [
      {
        type: '完整大纲',
        content: outlineContent,
        name: '大纲'
      }
    ];

    console.log(`生成章纲批次 ${batchNum}/${totalBatches}（第${startChapter}-${endChapter}章）`);

    const { data, error } = await supabase.functions.invoke('zhanggang_ai', {
      body: {
        prompt: customPrompt,
        contexts,
        userId: user?.id,
        batchInfo: {
          current: batchNum,
          total: totalBatches
        },
        wordsPerChapter,
        chaptersPerBatch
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

  const generateAllBatches = async (outlineContent: string) => {
    setIsGenerating(true);
    setProgress(prev => ({ ...prev, status: 'generating' }));

    const generatedContents: string[] = [];
    const totalBatches = Math.ceil(totalChapters / chaptersPerBatch);

    try {
      for (let batchNum = 1; batchNum <= totalBatches; batchNum++) {
        setProgress({
          current: batchNum,
          total: totalBatches,
          status: 'generating',
          generatedContents: [...generatedContents]
        });

        const content = await generateBatch(batchNum, totalBatches, outlineContent);
        generatedContents.push(content);

        const fullContent = generatedContents.join('\n\n---\n\n');
        setGeneratedOutline(fullContent);

        console.log(`完成批次 ${batchNum}/${totalBatches}`);
      }

      setProgress(prev => ({ 
        ...prev, 
        status: 'success',
        generatedContents 
      }));

      toast.success(`章纲生成完成，共${totalChapters}章，分${totalBatches}批生成`);
      triggerAIComplete();

      window.dispatchEvent(new CustomEvent('chapter-outline-generation-complete', {
        detail: { content: generatedContents.join('\n\n---\n\n') }
      }));

    } catch (error: any) {
      console.error('生成章纲失败:', error);
      setProgress(prev => ({ ...prev, status: 'error' }));
      toast.error(error.message || '生成章纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const startGeneration = useCallback((chapters: number, outlineContent: string) => {
    setTotalChapters(chapters);
    setIsConfigDialogOpen(false);
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setProgress({
      current: 0,
      total: Math.ceil(chapters / chaptersPerBatch),
      status: 'idle',
      generatedContents: []
    });

    generateAllBatches(outlineContent);
  }, [chaptersPerBatch]);

  const resumeGeneration = useCallback(async (
    startBatch: number,
    outlineContent: string
  ) => {
    if (totalChapters === 0) {
      toast.error('配置信息丢失，请重新配置');
      return;
    }

    setIsGenerating(true);
    setProgress(prev => ({ ...prev, status: 'generating' }));

    const generatedContents = [...progress.generatedContents];
    const totalBatches = Math.ceil(totalChapters / chaptersPerBatch);

    try {
      for (let batchNum = startBatch; batchNum <= totalBatches; batchNum++) {
        setProgress({
          current: batchNum,
          total: totalBatches,
          status: 'generating',
          generatedContents: [...generatedContents]
        });

        const content = await generateBatch(batchNum, totalBatches, outlineContent);
        generatedContents.push(content);

        const fullContent = generatedContents.join('\n\n---\n\n');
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
  }, [totalChapters, progress, chaptersPerBatch]);

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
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
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    isConfigDialogOpen,
    generatedOutline,
    totalChapters,
    wordsPerChapter,
    chaptersPerBatch,
    progress,
    setTotalChapters,
    setWordsPerChapter,
    openConfigDialog,
    closeConfigDialog,
    startGeneration,
    resumeGeneration,
    openGenerateDialog,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline
  };
}
