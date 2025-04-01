
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Novel } from '@/types/novel';
import { useSettings } from '@/contexts/SettingsContext';

export function useAiOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);
  const { getSettings } = useSettings();

  const generateSummary = async (novelId: string): Promise<string> => {
    setIsSummaryProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }
      
      // 获取AI设置
      const settings = await getSettings();
      
      const lastChapterIndex = novel.chapters.length - 1;
      const content = novel.chapters.slice(0, lastChapterIndex + 1).map(c => c.content).join('\n\n');
      
      const { data, error } = await supabase.functions.invoke('summary-ai', {
        body: {
          content,
          lastSummary: novel.summary,
          summaryPrompt: settings.summaryPrompt,
          summaryContext: settings.summaryContext
        }
      });
      
      if (error) {
        throw error;
      }
      
      const summary = data.summary;
      
      setNovels(prev => prev.map(n => 
        n.id === novelId ? 
          { ...n, summary, updatedAt: new Date() } : 
          n
      ));
      
      return summary;
    } catch (error) {
      console.error('Error generating summary:', error);
      toast.error('生成摘要失败，请重试');
      return '';
    } finally {
      setIsSummaryProcessing(false);
    }
  };

  const generateNextChapter = async (novelId: string, prompt: string): Promise<string> => {
    setIsWritingProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }
      
      // 获取AI设置
      const settings = await getSettings();
      
      const lastChapter = novel.chapters.length > 0 ? 
        novel.chapters[novel.chapters.length - 1] : 
        null;
      
      const { data, error } = await supabase.functions.invoke('writing-ai', {
        body: {
          prompt,
          summary: novel.summary,
          lastChapter: lastChapter ? lastChapter.content : null,
          writingPrompt: settings.writingPrompt,
          writingContext: settings.writingContext
        }
      });
      
      if (error) {
        throw error;
      }
      
      return data.content;
    } catch (error) {
      console.error('Error generating chapter:', error);
      toast.error('生成章节失败，请重试');
      return '';
    } finally {
      setIsWritingProcessing(false);
    }
  };

  const generateTagDimensions = async (prompt: string): Promise<string[]> => {
    setIsTagsProcessing(true);
    
    try {
      // 获取AI设置
      const settings = await getSettings();
      
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: { 
          prompt,
          tagsPrompt: settings.tagsPrompt,
          tagsContext: settings.tagsContext
        }
      });
      
      if (error) {
        throw error;
      }
      
      return data.tags;
    } catch (error) {
      console.error('Error generating tags:', error);
      toast.error('生成标签维度失败，请重试');
      return [];
    } finally {
      setIsTagsProcessing(false);
    }
  };

  return {
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  };
}
