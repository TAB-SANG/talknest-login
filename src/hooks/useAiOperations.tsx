
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Novel } from '@/types/novel';
import { toStringArray } from '@/utils/markdownConverter';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCharacterCount } from '@/hooks/useCharacterCount';

export function useAiOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);
  const { settings } = useSettings();
  const { user } = useAuth();
  const { checkLimit, updateCharacterCount } = useCharacterCount();

  const generateSummary = async (novelId: string): Promise<string> => {
    setIsSummaryProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }
      
      // 检查字符限制
      if (checkLimit(1000)) {
        throw new Error('您的字符使用配额已耗尽，请升级会员计划获取更多配额');
      }
      
      // 获取设置的摘要提示词和上下文环境
      const summaryPrompt = settings?.summaryPrompt || '';
      const summaryContext = settings?.summaryContext || '';
      
      const lastChapterIndex = novel.chapters.length - 1;
      const content = novel.chapters.slice(0, lastChapterIndex + 1).map(c => c.content).join('\n\n');
      
      const { data, error } = await supabase.functions.invoke('summary-ai', {
        body: {
          content,
          lastSummary: novel.summary,
          userId: user?.id,
          summaryPrompt, // 添加摘要提示词
          summaryContext // 添加摘要上下文环境
        }
      });
      
      if (error) {
        throw error;
      }
      
      const summary = data.summary;
      
      // 更新字符使用统计
      await updateCharacterCount(summary.length);
      
      setNovels(prev => prev.map(n => 
        n.id === novelId ? 
          { ...n, summary, updatedAt: new Date() } : 
          n
      ));
      
      return summary;
    } catch (error) {
      console.error('Error generating summary:', error);
      toast.error(error.message || '生成摘要失败，请重试');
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
      
      // 检查字符限制
      if (checkLimit(2000)) {
        throw new Error('您的字符使用配额已耗尽，请升级会员计划获取更多配额');
      }
      
      // 获取设置的写作提示词和上下文环境
      const writingPrompt = settings?.writingPrompt || '';
      const writingContext = settings?.writingContext || '';
      
      const lastChapter = novel.chapters.length > 0 ? 
        novel.chapters[novel.chapters.length - 1] : 
        null;
      
      const { data, error } = await supabase.functions.invoke('writing-ai', {
        body: {
          prompt,
          summary: novel.summary,
          lastChapter: lastChapter ? lastChapter.content : null,
          userId: user?.id,
          writingPrompt, // 添加写作提示词
          writingContext // 添加写作上下文环境
        }
      });
      
      if (error) {
        throw error;
      }
      
      const content = data.content;
      
      // 更新字符使用统计 (如果没有在edge function中更新)
      if (!user?.id) {
        await updateCharacterCount(content.length);
      }
      
      return content;
    } catch (error) {
      console.error('Error generating chapter:', error);
      toast.error(error.message || '生成章节失败，请重试');
      return '';
    } finally {
      setIsWritingProcessing(false);
    }
  };

  const generateTagDimensions = async (prompt: string): Promise<string[]> => {
    setIsTagsProcessing(true);
    
    try {
      // 检查字符限制
      if (checkLimit(500)) {
        throw new Error('您的字符使用配额已耗尽，请升级会员计划获取更多配额');
      }
      
      // 获取标签维度设置
      const tagsPrompt = settings?.tagsPrompt || '';
      const tagsContext = settings?.tagsContext || '';
      
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: { 
          prompt,
          tagsContext,
          tagsPrompt, // 添加标签维度提示词
          userId: user?.id
        }
      });
      
      if (error) {
        throw error;
      }
      
      const tags = toStringArray(data.tags);
      
      // 更新字符使用统计
      await updateCharacterCount(JSON.stringify(tags).length);
      
      // 确保返回的标签是字符串数组
      return tags;
    } catch (error) {
      console.error('Error generating tags:', error);
      toast.error(error.message || '生成标签维度失败，请重试');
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
