
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { uid } from '@/utils/uid';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAiOperations } from '@/hooks/useAiOperations';
import { useAuth } from '@/hooks/useAuth';
import { NovelSyncService } from '@/services/NovelSyncService';

export interface Novel {
  id: string;
  title: string;
  description: string;
  chapters: NovelChapter[];
  summary: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NovelChapter {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AiContextType {
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<Novel>;
  selectNovel: (id: string) => void;
  addChapter: (novelId: string, title: string, content: string) => Promise<void>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  deleteNovel: (novelId: string) => Promise<void>;
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
  clearLocalStorage: () => boolean;
  isWritingProcessing: boolean;
  isSummaryProcessing: boolean;
  isTagsProcessing: boolean;
}

const AiContext = createContext<AiContextType | undefined>(undefined);

export const AiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { 
    novels, 
    setNovels, 
    currentNovel, 
    selectNovel, 
    clearLocalStorage,
    mergeNovels 
  } = useNovelState();
  
  const { 
    createNovel, 
    addChapter, 
    updateChapter, 
    deleteChapter, 
    moveChapterUp, 
    moveChapterDown,
    deleteNovel 
  } = useNovelOperations(novels, setNovels);
  
  const { 
    generateSummary, 
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAiOperations(novels, setNovels);

  // 从Supabase自动加载数据
  useEffect(() => {
    if (user) {
      console.info('用户已登录，尝试自动加载云端数据');
      loadFromSupabase().catch(error => {
        console.error('自动加载云端数据失败:', error);
      });
    }
  }, [user]);

  // 同步小说到Supabase
  const syncToSupabase = async (novelId: string) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    const novel = novels.find(n => n.id === novelId);
    if (!novel) {
      toast.error('小说不存在');
      return;
    }

    try {
      const syncService = new NovelSyncService(user.id);
      await syncService.syncNovelToSupabase(novel);
      toast.success('同步到云端成功');
    } catch (error) {
      console.error('同步到Supabase失败:', error);
      toast.error('同步到云端失败');
      throw error;
    }
  };

  // 从Supabase加载小说
  const loadFromSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      const syncService = new NovelSyncService(user.id);
      const loadedNovels = await syncService.loadNovelsFromSupabase();
      
      if (loadedNovels.length === 0) {
        console.info('从云端加载的小说数据为空，保留本地数据');
        return;
      }

      // 合并云端和本地数据
      const mergedResult = mergeNovels(loadedNovels);
      console.info(`合并后的小说库包含 ${mergedResult.length} 本小说`);
      
      toast.success('从云端加载成功');
    } catch (error) {
      console.error('从Supabase加载失败:', error);
      toast.error('从云端加载失败');
      throw error;
    }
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
        deleteNovel,
        syncToSupabase,
        loadFromSupabase,
        clearLocalStorage,
        isWritingProcessing,
        isSummaryProcessing,
        isTagsProcessing,
      }}
    >
      {children}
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
