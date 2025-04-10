
import React, { createContext, useContext, useEffect } from 'react';
import { toast } from 'sonner';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toStringArray } from '@/utils/markdownConverter';

// Novel data types
export type NovelChapter = {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Novel = {
  id: string;
  title: string;
  description: string;
  chapters: NovelChapter[];
  summary: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

// Novel context types
type NovelContextType = {
  // Novel management
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<Novel>;
  selectNovel: (id: string) => void;
  
  // Chapter operations
  addChapter: (novelId: string, title: string, content: string) => Promise<NovelChapter>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  deleteNovel: (novelId: string) => Promise<void>;
  
  // Data operations
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
  clearLocalStorage: () => boolean;
};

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
      // First sync the novel
      const { data: novelData, error: novelError } = await supabase
        .from('novels')
        .upsert({
          id: novel.id,
          user_id: user.id,
          title: novel.title,
          description: novel.description,
          summary: novel.summary,
          tags: novel.tags,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (novelError) throw novelError;

      // Then sync all chapters
      for (let i = 0; i < novel.chapters.length; i++) {
        const chapter = novel.chapters[i];
        const { error: chapterError } = await supabase
          .from('novel_chapters')
          .upsert({
            id: chapter.id,
            novel_id: novel.id,
            title: chapter.title,
            content: chapter.content,
            position: i,
            updated_at: new Date().toISOString(),
          });

        if (chapterError) throw chapterError;
      }

      toast.success('同步到云端成功');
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
      // Load all novels
      const { data: novelsData, error: novelsError } = await supabase
        .from('novels')
        .select('*')
        .eq('user_id', user.id);

      if (novelsError) throw novelsError;

      if (!novelsData || novelsData.length === 0) {
        console.info('云端没有找到小说数据，保留本地数据');
        toast.info('云端没有找到小说数据');
        return;
      }

      console.info(`从云端加载了 ${novelsData.length} 本小说`);
      const loadedNovels: Novel[] = [];

      // Load chapters for each novel
      for (const novelData of novelsData) {
        try {
          const { data: chaptersData, error: chaptersError } = await supabase
            .from('novel_chapters')
            .select('*')
            .eq('novel_id', novelData.id)
            .order('position', { ascending: true });

          if (chaptersError) {
            console.error(`加载小说 "${novelData.title}" 的章节失败:`, chaptersError);
            continue; // Skip this novel but continue with others
          }

          const chapters: NovelChapter[] = (chaptersData || []).map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            content: chapter.content || '',
            createdAt: new Date(chapter.created_at),
            updatedAt: new Date(chapter.updated_at),
          }));

          // Ensure tags is a string array
          const tags: string[] = toStringArray(novelData.tags);

          loadedNovels.push({
            id: novelData.id,
            title: novelData.title,
            description: novelData.description || '',
            summary: novelData.summary || '',
            tags: tags,
            chapters,
            createdAt: new Date(novelData.created_at),
            updatedAt: new Date(novelData.updated_at),
          });

          console.info(`加载小说成功: ${novelData.title}，包含 ${chapters.length} 个章节`);
        } catch (error) {
          console.error(`处理小说 "${novelData.title}" 时出错:`, error);
        }
      }

      if (loadedNovels.length === 0) {
        console.info('从云端加载的小说数据处理后为空，保留本地数据');
        toast.warning('从云端加载的小说数据处理失败');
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
