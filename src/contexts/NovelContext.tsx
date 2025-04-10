
import React, { createContext, useContext, useEffect } from 'react';
import { toast } from 'sonner';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAuth } from '@/hooks/useAuth';
import { Novel, NovelChapter, NovelContextType } from '@/types/novel';
import { NovelSyncService } from '@/services/NovelSyncService';

const NovelContext = createContext<NovelContextType | undefined>(undefined);

export function NovelProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { novels, setNovels, currentNovel, selectNovel, clearLocalStorage, mergeNovels } = useNovelState();
  const { 
    createNovel, 
    addChapter, 
    updateChapter, 
    deleteChapter, 
    moveChapterUp, 
    moveChapterDown,
    deleteNovel
  } = useNovelOperations(novels, setNovels);

  // Auto-load data from Supabase when user signs in
  useEffect(() => {
    if (user) {
      console.info('用户已登录，尝试自动加载云端数据');
      loadFromSupabase().catch(error => {
        console.error('自动加载云端数据失败:', error);
      });
    }
  }, [user]);

  // Sync novel to Supabase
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
    } catch (error) {
      console.error('同步到Supabase失败:', error);
      toast.error('同步到云端失败');
    }
  };

  // Load novels from Supabase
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

      // Merge cloud and local data instead of overwriting
      const mergedResult = mergeNovels(loadedNovels);
      console.info(`合并后的小说库包含 ${mergedResult.length} 本小说`);
      
      toast.success('从云端加载成功');
    } catch (error) {
      console.error('从Supabase加载失败:', error);
      toast.error('从云端加载失败');
    }
  };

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

// Re-export types
export type { Novel, NovelChapter };
