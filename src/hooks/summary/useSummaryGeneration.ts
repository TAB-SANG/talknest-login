import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface ChapterSummary {
  chapterIndex: number;
  chapterTitle: string;
  summary: string;
}

export function useSummaryGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaries, setSummaries] = useState<ChapterSummary[]>([]);
  const { user } = useAuth();

  const generateChapterSummary = async (
    chapterIndex: number,
    chapterTitle: string,
    chapterContent: string
  ): Promise<string> => {
    const { data, error } = await supabase.functions.invoke('zhaiyao_ai', {
      body: {
        prompt: `请为以下章节生成简洁的摘要（100-300字）：\n\n章节标题：${chapterTitle}\n\n章节内容：\n${chapterContent}`,
        userId: user?.id,
        chapterInfo: {
          index: chapterIndex,
          title: chapterTitle
        }
      }
    });

    if (error) {
      throw new Error(`生成摘要失败: ${error.message}`);
    }

    if (!data || !data.content) {
      throw new Error('返回数据为空');
    }

    return data.content;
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
    generateChapterSummary,
    generateAllSummaries,
    formatSummaries
  };
}
