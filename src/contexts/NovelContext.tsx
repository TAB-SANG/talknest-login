
import React, { createContext, useContext } from 'react';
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

  // 将小说同步到Supabase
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
      // 首先同步小说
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

      // 然后同步章节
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

  // 从Supabase加载小说数据
  const loadFromSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      // 加载所有小说
      const { data: novelsData, error: novelsError } = await supabase
        .from('novels')
        .select('*')
        .eq('user_id', user.id);

      if (novelsError) throw novelsError;

      if (!novelsData || novelsData.length === 0) {
        // 如果没有找到小说数据，使用本地数据
        console.info('云端没有找到小说数据，保留本地数据');
        toast.info('云端没有找到小说数据');
        return;
      }

      console.info(`从云端加载了 ${novelsData.length} 本小说`);
      const loadedNovels: Novel[] = [];

      // 为每个小说加载章节
      for (const novelData of novelsData) {
        try {
          const { data: chaptersData, error: chaptersError } = await supabase
            .from('novel_chapters')
            .select('*')
            .eq('novel_id', novelData.id)
            .order('position', { ascending: true });

          if (chaptersError) {
            console.error(`加载小说 "${novelData.title}" 的章节失败:`, chaptersError);
            continue; // 跳过这本小说的章节加载，但继续处理其他小说
          }

          const chapters: NovelChapter[] = (chaptersData || []).map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            content: chapter.content || '',
            createdAt: new Date(chapter.created_at),
            updatedAt: new Date(chapter.updated_at),
          }));

          // 使用toStringArray函数确保tags是字符串数组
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

      // 合并云端和本地数据，而不是直接覆盖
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
