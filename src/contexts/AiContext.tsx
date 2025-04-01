
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Novel, NovelChapter, AiContextType } from '@/types/novel';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAiOperations } from '@/hooks/useAiOperations';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { toast } from 'sonner';

const AiContext = createContext<AiContextType | undefined>(undefined);

export const AiProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [novels, setNovels] = useState<Novel[]>([]);
  const [currentContent, setCurrentContent] = useState<string>('');
  const [currentChapter, setCurrentChapter] = useState<NovelChapter | null>(null);
  const [summary, setSummary] = useState<string>('');

  // 从设置中获取 prompt
  const [tagsContextPrompt, setTagsContextPrompt] = useState<string>('');
  const [writingContextPrompt, setWritingContextPrompt] = useState<string>('');
  const [summaryContextPrompt, setSummaryContextPrompt] = useState<string>('');
  const [tagsPrompt, setTagsPrompt] = useState<string>('');
  const [writingPrompt, setWritingPrompt] = useState<string>('');
  const [summaryPrompt, setSummaryPrompt] = useState<string>('');

  // 使用 useNovelState 和 useNovelOperations 钩子
  const { 
    currentNovel,
    selectNovel 
  } = useNovelState();

  // 创建和处理小说操作
  const {
    createNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown
  } = useNovelOperations(novels, setNovels);

  // 使用 useAiOperations 和 useSupabaseSync 钩子
  const { 
    generateTags: generateTagDimensions, 
    generateContent: generateNextChapter, 
    generateSummary, 
    isAiGenerating 
  } = useAiOperations(
    tagsContextPrompt, 
    writingContextPrompt, 
    summaryContextPrompt, 
    tagsPrompt, 
    writingPrompt, 
    summaryPrompt,
    user?.supabaseUser // 使用 supabaseUser 属性传递原始 Supabase 用户对象
  );

  const { 
    syncToSupabase, 
    loadFromSupabase, 
    isSyncing 
  } = useSupabaseSync(
    novels,
    setNovels,
    currentNovel,
    selectNovel,
    user?.supabaseUser // 使用 supabaseUser 属性传递原始 Supabase 用户对象
  );

  // 处理状态
  const isWritingProcessing = false; // 这里可以根据需要实现
  const isTagsProcessing = false; // 这里可以根据需要实现
  const isSummaryProcessing = false; // 这里可以根据需要实现

  return (
    <AiContext.Provider value={{
      novels,
      currentNovel,
      currentContent,
      currentChapter,
      summary,
      setCurrentContent,
      setCurrentChapter,
      setSummary,
      createNovel,
      selectNovel,
      addChapter,
      updateChapter,
      deleteChapter,
      moveChapterUp,
      moveChapterDown,
      generateTagDimensions,
      generateNextChapter,
      generateSummary,
      syncToSupabase,
      loadFromSupabase,
      isAiGenerating,
      isWritingProcessing,
      isTagsProcessing,
      isSummaryProcessing,
      isSyncing,
      tagsContextPrompt,
      writingContextPrompt,
      summaryContextPrompt,
      tagsPrompt,
      writingPrompt,
      summaryPrompt,
      setTagsContextPrompt,
      setWritingContextPrompt,
      setSummaryContextPrompt,
      setTagsPrompt,
      setWritingPrompt,
      setSummaryPrompt
    }}>
      {children}
    </AiContext.Provider>
  );
};

export function useAi() {
  const context = useContext(AiContext);
  if (!context) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
}

// Export NovelChapter and Novel types for use in components
export type { Novel, NovelChapter };
