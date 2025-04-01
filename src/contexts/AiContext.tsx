
import React, { createContext, useContext } from 'react';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAiOperations } from '@/hooks/useAiOperations';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';
import { useAuth } from '@/hooks/useAuth';
import { AiContextType } from '@/types/novel';

const AiContext = createContext<AiContextType | undefined>(undefined);

export function AiProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { novels, setNovels, currentNovel, selectNovel } = useNovelState();
  const { createNovel, addChapter, updateChapter, deleteChapter, moveChapterUp, moveChapterDown } = useNovelOperations(novels, setNovels);
  const { 
    generateSummary, 
    generateNextChapter, 
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAiOperations(novels, setNovels);
  const { syncToSupabase, loadFromSupabase } = useSupabaseSync(novels, setNovels);

  // 包装函数，确保用户状态传递给钩子函数
  const handleSyncToSupabase = async (novelId: string) => {
    await syncToSupabase(novelId, user);
  };

  const handleLoadFromSupabase = async () => {
    await loadFromSupabase(user);
  };

  return (
    <AiContext.Provider
      value={{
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
      }}
    >
      {children}
    </AiContext.Provider>
  );
}

export function useAi() {
  const context = useContext(AiContext);
  if (context === undefined) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
}

// 重新导出类型，以便其他文件可以导入
export { Novel, NovelChapter } from '@/types/novel';
