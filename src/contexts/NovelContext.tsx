
import React, { createContext, useContext } from 'react';
import { useAi } from '@/contexts/AiContext';
import { Novel, NovelChapter, NovelContextType } from '@/types/novel';

const NovelContext = createContext<NovelContextType | undefined>(undefined);

export function NovelProvider({ children }: { children: React.ReactNode }) {
  const {
    novels,
    currentNovel,
    createNovel,
    selectNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    deleteNovel,
    syncToSupabase,
    loadFromSupabase,
    clearLocalStorage,
    isFileSystemEnabled,
    isFileSystemSupported,
    enableFileSystem,
    loadFromFileSystem,
    exportAllNovels,
    importNovels,
    updateNovelTitle,
    mergeNovels
  } = useAi();

  return (
    <NovelContext.Provider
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
        deleteNovel,
        syncToSupabase,
        loadFromSupabase,
        clearLocalStorage,
        isFileSystemEnabled,
        isFileSystemSupported,
        enableFileSystem,
        loadFromFileSystem,
        exportAllNovels,
        importNovels,
        updateNovelTitle,
        mergeNovels
      }}
    >
      {children}
    </NovelContext.Provider>
  );
}

export function useNovel() {
  const context = useContext(NovelContext);
  if (context === undefined) {
    throw new Error('useNovel must be used within a NovelProvider');
  }
  return context;
}

export type { Novel, NovelChapter };
