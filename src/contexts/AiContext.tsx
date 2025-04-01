import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Novel, Chapter } from '@/types/novel';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAiOperations } from '@/hooks/useAiOperations';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { toast } from 'sonner';

interface AiContextType {
  novels: Novel[];
  currentNovel: Novel | null;
  currentContent: string;
  currentChapter: Chapter | null;
  summary: string;
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>;
  setCurrentNovel: React.Dispatch<React.SetStateAction<Novel | null>>;
  setCurrentContent: React.Dispatch<React.SetStateAction<string>>;
  setCurrentChapter: React.Dispatch<React.SetStateAction<Chapter | null>>;
  setSummary: React.Dispatch<React.SetStateAction<string>>;
  generateTags: (
    lastChapterContent: string,
    lastChapterTitle: string,
    currentSummary: string,
  ) => Promise<string[] | null>;
  generateContent: (
    lastChapterContent: string,
    lastChapterTitle: string,
    currentSummary: string,
    selectedTags: string[],
  ) => Promise<string | null>;
  generateSummary: (
    lastId: string | null,
    chapters: { title: string; content: string }[],
  ) => Promise<string | null>;
  syncToSupabase: () => Promise<void>;
  loadFromSupabase: () => Promise<void>;
  isAiGenerating: boolean;
  isSyncing: boolean;
  tagsContextPrompt: string;
  writingContextPrompt: string;
  summaryContextPrompt: string;
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  setTagsContextPrompt: React.Dispatch<React.SetStateAction<string>>;
  setWritingContextPrompt: React.Dispatch<React.SetStateAction<string>>;
  setSummaryContextPrompt: React.Dispatch<React.SetStateAction<string>>;
  setTagsPrompt: React.Dispatch<React.SetStateAction<string>>;
  setWritingPrompt: React.Dispatch<React.SetStateAction<string>>;
  setSummaryPrompt: React.Dispatch<React.SetStateAction<string>>;
}

const AiContext = createContext<AiContextType | undefined>(undefined);

export const AiProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [novels, setNovels] = useState<Novel[]>([]);
  const [currentNovel, setCurrentNovel] = useState<Novel | null>(null);
  const [currentContent, setCurrentContent] = useState<string>('');
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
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
    
  } = useNovelState();

  // 使用 useAiOperations 和 useSupabaseSync 钩子
  const { 
    generateTags, 
    generateContent, 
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
    setCurrentNovel,
    user?.supabaseUser // 使用 supabaseUser 属性传递原始 Supabase 用户对象
  );

  // 其他函数

  return (
    <AiContext.Provider value={{
      novels,
      currentNovel,
      currentContent,
      currentChapter,
      summary,
      setNovels,
      setCurrentNovel,
      setCurrentContent,
      setCurrentChapter,
      setSummary,
      generateTags,
      generateContent,
      generateSummary,
      syncToSupabase,
      loadFromSupabase,
      isAiGenerating,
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
