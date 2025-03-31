import React, { createContext, useContext, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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
  
  // AI operations
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  
  // Processing states
  isSummaryProcessing: boolean;
  isWritingProcessing: boolean;
  isTagsProcessing: boolean;
};

const AiContext = createContext<AiContextType | undefined>(undefined);

export function AiProvider({ children }: { children: React.ReactNode }) {
  const [novels, setNovels] = useState<Novel[]>(() => {
    const saved = localStorage.getItem('novels');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    return localStorage.getItem('currentNovelId');
  });
  
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  React.useEffect(() => {
    localStorage.setItem('novels', JSON.stringify(novels));
  }, [novels]);

  React.useEffect(() => {
    if (currentNovelId) {
      localStorage.setItem('currentNovelId', currentNovelId);
    } else {
      localStorage.removeItem('currentNovelId');
    }
  }, [currentNovelId]);

  const createNovel = async (title: string, description: string) => {
    const newNovel: Novel = {
      id: 'novel-' + Date.now(),
      title,
      description,
      chapters: [],
      summary: '',
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setNovels(prev => [newNovel, ...prev]);
    setCurrentNovelId(newNovel.id);
  };

  const selectNovel = (id: string) => {
    setCurrentNovelId(id);
  };

  const addChapter = async (novelId: string, title: string, content: string) => {
    const newChapter: NovelChapter = {
      id: 'chapter-' + Date.now(),
      title,
      content,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setNovels(prev => prev.map(novel => 
      novel.id === novelId ? 
        { 
          ...novel, 
          chapters: [...novel.chapters, newChapter],
          updatedAt: new Date()
        } : 
        novel
    ));
  };

  const updateChapter = async (novelId: string, chapterId: string, title: string, content: string) => {
    setNovels(prev => prev.map(novel => 
      novel.id === novelId ? 
        { 
          ...novel, 
          chapters: novel.chapters.map(chapter => 
            chapter.id === chapterId ? 
              { ...chapter, title, content, updatedAt: new Date() } : 
              chapter
          ),
          updatedAt: new Date()
        } : 
        novel
    ));
  };

  const deleteChapter = async (novelId: string, chapterId: string) => {
    try {
      setNovels(prev => prev.map(novel => 
        novel.id === novelId ? 
          { 
            ...novel, 
            chapters: novel.chapters.filter(chapter => chapter.id !== chapterId),
            updatedAt: new Date()
          } : 
          novel
      ));
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error deleting chapter:', error);
      toast.error('删除章节失败');
      return Promise.reject(error);
    }
  };

  const moveChapterUp = async (novelId: string, chapterId: string) => {
    try {
      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        const chapters = [...novel.chapters];
        const index = chapters.findIndex(chapter => chapter.id === chapterId);
        
        if (index <= 0) return novel; // 如果是第一章，无法上移
        
        // 交换位置
        [chapters[index], chapters[index - 1]] = [chapters[index - 1], chapters[index]];
        
        return {
          ...novel,
          chapters,
          updatedAt: new Date()
        };
      }));
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error moving chapter up:', error);
      toast.error('上移章节失败');
      return Promise.reject(error);
    }
  };

  const moveChapterDown = async (novelId: string, chapterId: string) => {
    try {
      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        const chapters = [...novel.chapters];
        const index = chapters.findIndex(chapter => chapter.id === chapterId);
        
        if (index < 0 || index >= chapters.length - 1) return novel; // 如果是最后一章，无法下移
        
        // 交换位置
        [chapters[index], chapters[index + 1]] = [chapters[index + 1], chapters[index]];
        
        return {
          ...novel,
          chapters,
          updatedAt: new Date()
        };
      }));
      
      return Promise.resolve();
    } catch (error) {
      console.error('Error moving chapter down:', error);
      toast.error('下移章节失败');
      return Promise.reject(error);
    }
  };

  const generateSummary = async (novelId: string): Promise<string> => {
    setIsSummaryProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }
      
      const lastChapterIndex = novel.chapters.length - 1;
      const content = novel.chapters.slice(0, lastChapterIndex + 1).map(c => c.content).join('\n\n');
      
      const { data, error } = await supabase.functions.invoke('summary-ai', {
        body: {
          content,
          lastSummary: novel.summary
        }
      });
      
      if (error) {
        throw error;
      }
      
      const summary = data.summary;
      
      setNovels(prev => prev.map(n => 
        n.id === novelId ? 
          { ...n, summary, updatedAt: new Date() } : 
          n
      ));
      
      return summary;
    } catch (error) {
      console.error('Error generating summary:', error);
      toast.error('生成摘要失败，请重试');
      return '';
    } finally {
      setIsSummaryProcessing(false);
    }
  };

  const generateNextChapter = async (novelId: string, prompt: string): Promise<string> => {
    setIsWritingProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }
      
      const lastChapter = novel.chapters.length > 0 ? 
        novel.chapters[novel.chapters.length - 1] : 
        null;
      
      const { data, error } = await supabase.functions.invoke('writing-ai', {
        body: {
          prompt,
          summary: novel.summary,
          lastChapter: lastChapter ? lastChapter.content : null
        }
      });
      
      if (error) {
        throw error;
      }
      
      return data.content;
    } catch (error) {
      console.error('Error generating chapter:', error);
      toast.error('生成章节失败，请重试');
      return '';
    } finally {
      setIsWritingProcessing(false);
    }
  };

  const generateTagDimensions = async (prompt: string): Promise<string[]> => {
    setIsTagsProcessing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: { prompt }
      });
      
      if (error) {
        throw error;
      }
      
      return data.tags;
    } catch (error) {
      console.error('Error generating tags:', error);
      toast.error('生成标签维度失败，请重试');
      return [];
    } finally {
      setIsTagsProcessing(false);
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
        isSummaryProcessing,
        isWritingProcessing,
        isTagsProcessing,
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
