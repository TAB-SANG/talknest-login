import React, { createContext, useContext } from 'react';
import { toast } from 'sonner';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { useAiOperations } from '@/hooks/useAiOperations';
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
  outline: NovelChapter | null; // 新增大纲属性
};

// AI context types
type AiContextType = {
  // Novel management
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<void>;
  selectNovel: (id: string) => void;
  
  // Chapter operations
  addChapter: (novelId: string, title: string, content: string) => Promise<void>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  
  // Outline operations
  createOutline: (novelId: string, content: string) => Promise<void>;
  updateOutline: (novelId: string, content: string) => Promise<void>;
  
  // AI operations
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  
  // Processing states
  isSummaryProcessing: boolean;
  isWritingProcessing: boolean;
  isTagsProcessing: boolean;
  
  // Data operations
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
};

const AiContext = createContext<AiContextType | undefined>(undefined);

export function AiProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { novels, setNovels, currentNovel, selectNovel } = useNovelState();
  const { 
    createNovel, 
    addChapter, 
    updateChapter, 
    deleteChapter, 
    moveChapterUp, 
    moveChapterDown,
    createOutline,
    updateOutline
  } = useNovelOperations(novels, setNovels);
  
  const { 
    generateSummary, 
    generateNextChapter, 
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAiOperations(novels, setNovels);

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
          outline: novel.outline ? {
            id: novel.outline.id,
            title: novel.outline.title,
            content: novel.outline.content,
          } : null,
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
        return;
      }

      const loadedNovels: Novel[] = [];

      // 为每个小说加载章节
      for (const novelData of novelsData) {
        const { data: chaptersData, error: chaptersError } = await supabase
          .from('novel_chapters')
          .select('*')
          .eq('novel_id', novelData.id)
          .order('position', { ascending: true });

        if (chaptersError) throw chaptersError;

        const chapters: NovelChapter[] = (chaptersData || []).map(chapter => ({
          id: chapter.id,
          title: chapter.title,
          content: chapter.content || '',
          createdAt: new Date(chapter.created_at),
          updatedAt: new Date(chapter.updated_at),
        }));

        // 使用toStringArray函数确保tags是字符串数组
        const tags: string[] = toStringArray(novelData.tags);
        
        // 处理大纲数据
        let outline: NovelChapter | undefined = undefined;
        if (novelData.outline) {
          outline = {
            id: novelData.outline.id || `outline-${Date.now()}`,
            title: novelData.outline.title || '大纲',
            content: novelData.outline.content || '',
            createdAt: new Date(),
            updatedAt: new Date(),
          };
        }

        loadedNovels.push({
          id: novelData.id,
          title: novelData.title,
          description: novelData.description || '',
          summary: novelData.summary || '',
          tags: tags,
          chapters,
          outline,
          createdAt: new Date(novelData.created_at),
          updatedAt: new Date(novelData.updated_at),
        });
      }

      // 保存到本地状态
      setNovels(loadedNovels);
      toast.success('从云端加载成功');
    } catch (error) {
      console.error('从Supabase加载失败:', error);
      toast.error('从云端加载失败');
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
        createOutline,
        updateOutline,
        generateSummary,
        generateNextChapter,
        generateTagDimensions,
        isSummaryProcessing,
        isWritingProcessing,
        isTagsProcessing,
        syncToSupabase,
        loadFromSupabase,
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
