
import React, { createContext, useContext } from 'react';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useNovelAiIntegration } from '@/hooks/novel/useNovelAiIntegration';
import { Novel, NovelChapter, NovelContextType } from '@/types/novel';

const NovelContext = createContext<NovelContextType | undefined>(undefined);

export function NovelProvider({ children }: { children: React.ReactNode }) {
  const novelState = useNovelState();
  const novelOperations = useNovelOperations(novelState.novels, novelState.setNovels);
  const aiIntegration = useNovelAiIntegration(novelState.novels, novelState.mergeNovels);

  return (
    <NovelContext.Provider
      value={{
        novels: novelState.novels,
        currentNovel: novelState.currentNovel,
        createNovel: novelOperations.createNovel,
        selectNovel: novelState.selectNovel,
        addChapter: novelOperations.addChapter,
        updateChapter: novelOperations.updateChapter,
        deleteChapter: novelOperations.deleteChapter,
        moveChapterUp: novelOperations.moveChapterUp,
        moveChapterDown: novelOperations.moveChapterDown,
        deleteNovel: novelOperations.deleteNovel,
        addVolume: novelOperations.addVolume,
        updateVolumeTitle: novelOperations.updateVolumeTitle,
        deleteVolume: novelOperations.deleteVolume,
        moveVolumeUp: novelOperations.moveVolumeUp,
        moveVolumeDown: novelOperations.moveVolumeDown,
        syncToSupabase: aiIntegration.syncToSupabase,
        loadFromSupabase: aiIntegration.loadFromSupabase,
        clearLocalStorage: novelState.clearLocalStorage,
        isFileSystemEnabled: novelState.isFileSystemEnabled,
        isFileSystemSupported: novelState.isFileSystemSupported,
        enableFileSystem: novelState.enableFileSystem,
        loadFromFileSystem: novelState.loadFromFileSystem,
        exportAllNovels: novelState.exportAllNovels,
        importNovels: novelState.importNovels,
        updateNovelTitle: novelOperations.updateNovelTitle,
        mergeNovels: novelState.mergeNovels,
        setNovels: novelState.setNovels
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
