
import React, { createContext, useContext } from 'react';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAiOperations } from '@/hooks/useAiOperations';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { useAuth } from '@/contexts/AuthContext'; // Updated import path
import { AiContextType } from '@/types/novel';

// 创建Context
const AiContext = createContext<AiContextType | undefined>(undefined);

/**
 * AI小说助手上下文提供者
 */
export function AiProvider({ children }: { children: React.ReactNode }) {
  // 获取用户身份信息
  const { user } = useAuth();
  
  // 小说状态管理
  const { novels, setNovels, currentNovel, selectNovel } = useNovelState();
  
  // 小说操作相关钩子
  const { 
    createNovel, 
    addChapter, 
    updateChapter, 
    deleteChapter, 
    moveChapterUp, 
    moveChapterDown 
  } = useNovelOperations(novels, setNovels);
  
  // AI操作相关钩子
  const { 
    generateSummary, 
    generateNextChapter, 
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAiOperations(novels, setNovels);
  
  // Supabase同步操作
  const { syncToSupabase, loadFromSupabase } = useSupabaseSync(novels, setNovels);

  // 包装函数，确保用户状态传递给钩子函数
  const handleSyncToSupabase = async (novelId: string) => {
    await syncToSupabase(novelId, user);
  };

  const handleLoadFromSupabase = async () => {
    await loadFromSupabase(user);
  };

  // 构建Context值
  const contextValue: AiContextType = {
    novels,
    currentNovel,
    createNovel,
    selectNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing,
    syncToSupabase: handleSyncToSupabase,
    loadFromSupabase: handleLoadFromSupabase,
  };

  return (
    <AiContext.Provider value={contextValue}>
      {children}
    </AiContext.Provider>
  );
}

/**
 * 使用AI小说助手的Hook
 */
export function useAi() {
  const context = useContext(AiContext);
  if (context === undefined) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
}

// 重新导出类型，使用 export type 语法
export type { Novel, NovelChapter } from '@/types/novel';
