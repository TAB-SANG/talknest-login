
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';

export function useAiOperations(
  tagsContextPrompt: string,
  writingContextPrompt: string,
  summaryContextPrompt: string,
  tagsPrompt: string,
  writingPrompt: string,
  summaryPrompt: string,
  user: User | undefined
) {
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // 生成标签的函数
  const generateTags = async (
    lastChapterContent: string,
    lastChapterTitle: string,
    currentSummary: string,
  ) => {
    if (!user) {
      toast.error('请先登录');
      return null;
    }

    setIsAiGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: {
          userId: user.id,
          tagsContext: tagsContextPrompt,
          tagsPrompt: tagsPrompt,
          lastChapterContent,
          lastChapterTitle,
          currentSummary,
        },
      });

      if (error) {
        console.error('生成标签失败:', error);
        toast.error('生成标签失败');
        return null;
      }

      return data;
    } catch (error) {
      console.error('生成标签过程中出错:', error);
      toast.error('生成标签过程中出错');
      return null;
    } finally {
      setIsAiGenerating(false);
    }
  };

  // 生成内容的函数
  const generateContent = async (
    lastChapterContent: string,
    lastChapterTitle: string,
    currentSummary: string,
    selectedTags: string[],
  ) => {
    if (!user) {
      toast.error('请先登录');
      return null;
    }

    setIsAiGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('writing-ai', {
        body: {
          userId: user.id,
          writingContext: writingContextPrompt,
          writingPrompt: writingPrompt,
          lastChapterContent,
          lastChapterTitle,
          currentSummary,
          selectedTags,
        },
      });

      if (error) {
        console.error('生成内容失败:', error);
        toast.error('生成内容失败');
        return null;
      }

      return data;
    } catch (error) {
      console.error('生成内容过程中出错:', error);
      toast.error('生成内容过程中出错');
      return null;
    } finally {
      setIsAiGenerating(false);
    }
  };

  // 生成摘要的函数
  const generateSummary = async (
    lastId: string | null,
    chapters: { title: string; content: string }[],
  ) => {
    if (!user) {
      toast.error('请先登录');
      return null;
    }

    setIsAiGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('summary-ai', {
        body: {
          userId: user.id,
          summaryContext: summaryContextPrompt,
          summaryPrompt: summaryPrompt,
          lastId,
          chapters,
        },
      });

      if (error) {
        console.error('生成摘要失败:', error);
        toast.error('生成摘要失败');
        return null;
      }

      return data;
    } catch (error) {
      console.error('生成摘要过程中出错:', error);
      toast.error('生成摘要过程中出错');
      return null;
    } finally {
      setIsAiGenerating(false);
    }
  };

  return {
    generateTags,
    generateContent,
    generateSummary,
    isAiGenerating,
  };
}
