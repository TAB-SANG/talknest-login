
import React, { createContext, useContext, useEffect } from 'react';
import { Novel, NovelChapter } from '@/types/novel';
import { useNovelState } from '@/hooks/novel/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useNovelAiIntegration } from '@/hooks/novel/useNovelAiIntegration';
import { AiGenerationProvider } from './AiGenerationContext';
import useAiOperations from '@/hooks/useAiOperations';

export interface AiContextType {
  // 小说状态
  novels: Novel[];
  currentNovel: Novel | null;
  
  // 小说操作
  createNovel: (title: string, description: string) => Promise<Novel>;
  selectNovel: (id: string) => void;
  deleteNovel: (novelId: string) => Promise<void>;
  updateNovelTitle: (novelId: string, title: string) => Promise<void>;
  
  // 章节操作
  addChapter: (novelId: string, title: string, content: string) => Promise<NovelChapter>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  
  // AI生成功能
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  
  // 云端同步
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
  
  // 数据管理
  clearLocalStorage: () => boolean;
  
  // 处理状态
  isWritingProcessing: boolean;
  isSummaryProcessing: boolean;
  isTagsProcessing: boolean;
  
  // 文件系统功能
  isFileSystemEnabled: boolean;
  isFileSystemSupported: boolean;
  enableFileSystem: () => Promise<boolean>;
  loadFromFileSystem: () => Promise<boolean>;
  exportAllNovels: () => Promise<boolean>;
  importNovels: () => Promise<boolean>;
}

const AiContext = createContext<AiContextType | undefined>(undefined);

export const AiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const novelState = useNovelState();
  const novelOperations = useNovelOperations(
    novelState.novels, 
    novelState.setNovels, 
    novelState.saveNovelsToStorage
  );
  const aiIntegration = useNovelAiIntegration(novelState.novels, novelState.mergeNovels);
  
  // 定义正确的updateNovelSummary函数
  const updateNovelSummary = (novelId: string, summary: string) => {
    const updatedNovels = novelState.novels.map(novel => 
      novel.id === novelId 
        ? { ...novel, summary, updatedAt: new Date() }
        : novel
    );
    novelState.setNovels(updatedNovels);
  };
  
  const { 
    generateSummary, 
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAiOperations(novelState.novels, updateNovelSummary);

  // 实现updateNovelTitle方法
  const updateNovelTitle = async (novelId: string, title: string) => {
    const novelIndex = novelState.novels.findIndex(n => n.id === novelId);
    if (novelIndex === -1) {
      throw new Error('小说不存在');
    }

    const updatedNovels = [...novelState.novels];
    updatedNovels[novelIndex] = {
      ...updatedNovels[novelIndex],
      title,
      updatedAt: new Date()
    };

    novelState.setNovels(updatedNovels);
  };

  // 自动加载云端数据
  useEffect(() => {
    if (aiIntegration.isLoggedIn) {
      console.info('用户已登录，尝试自动加载云端数据');
      aiIntegration.loadFromSupabase().catch(error => {
        console.error('自动加载云端数据失败:', error);
      });
    }
  }, [aiIntegration.isLoggedIn]);

  const contextValue: AiContextType = {
    // 小说状态
    novels: novelState.novels,
    currentNovel: novelState.currentNovel,
    
    // 小说操作
    createNovel: novelOperations.createNovel,
    selectNovel: novelState.selectNovel,
    deleteNovel: novelOperations.deleteNovel,
    updateNovelTitle,
    
    // 章节操作
    addChapter: novelOperations.addChapter,
    updateChapter: novelOperations.updateChapter,
    deleteChapter: novelOperations.deleteChapter,
    moveChapterUp: novelOperations.moveChapterUp,
    moveChapterDown: novelOperations.moveChapterDown,
    
    // AI生成功能
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    
    // 云端同步
    syncToSupabase: aiIntegration.syncToSupabase,
    loadFromSupabase: aiIntegration.loadFromSupabase,
    
    // 数据管理
    clearLocalStorage: novelState.clearLocalStorage,
    
    // 处理状态
    isWritingProcessing,
    isSummaryProcessing,
    isTagsProcessing,
    
    // 文件系统功能
    isFileSystemEnabled: novelState.isFileSystemEnabled,
    isFileSystemSupported: novelState.isFileSystemSupported,
    enableFileSystem: novelState.enableFileSystem,
    loadFromFileSystem: novelState.loadFromFileSystem,
    exportAllNovels: novelState.exportAllNovels,
    importNovels: novelState.importNovels,
  };

  return (
    <AiContext.Provider value={contextValue}>
      <AiGenerationProvider novels={novelState.novels} updateNovelSummary={updateNovelSummary}>
        {children}
      </AiGenerationProvider>
    </AiContext.Provider>
  );
};

export const useAi = () => {
  const context = useContext(AiContext);
  if (context === undefined) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
};

export type { Novel, NovelChapter };
