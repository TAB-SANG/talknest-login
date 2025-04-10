
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Novel } from '@/types/novel';
import { uid } from '@/utils/uid'; // 假设我们有一个uid生成函数

// 定义类型
export type { Novel };

type AiContextType = {
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<Novel>;
  updateNovel: (novel: Novel) => Promise<Novel>;
  deleteNovel: (id: string) => Promise<void>;
  selectNovel: (id: string) => void;
  loadFromSupabase: () => Promise<void>;
  clearLocalStorage: () => boolean;
  addChapter: (novelId: string, title: string, content: string) => Promise<void>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
};

// 创建上下文
const AiContext = createContext<AiContextType | undefined>(undefined);

// Provider组件
export const AiProvider = ({ children }: { children: React.ReactNode }) => {
  // 使用函数初始化以避免重复从localStorage读取
  const [novels, setNovels] = useState<Novel[]>(() => {
    try {
      const saved = localStorage.getItem('novels');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error loading novels from localStorage:', error);
      return [];
    }
  });
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('currentNovelId');
    } catch (error) {
      console.error('Error loading currentNovelId from localStorage:', error);
      return null;
    }
  });

  // 计算当前小说
  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 存储小说到localStorage
  useEffect(() => {
    try {
      localStorage.setItem('novels', JSON.stringify(novels));
    } catch (error) {
      console.error('Error saving novels to localStorage:', error);
      toast.error('小说数据保存失败');
    }
  }, [novels]);

  // 存储当前小说ID到localStorage
  useEffect(() => {
    try {
      if (currentNovelId) {
        localStorage.setItem('currentNovelId', currentNovelId);
      } else {
        localStorage.removeItem('currentNovelId');
      }
    } catch (error) {
      console.error('Error saving currentNovelId to localStorage:', error);
    }
  }, [currentNovelId]);

  // 创建新小说
  const createNovel = async (title: string, description: string) => {
    if (!title.trim()) {
      toast.error('小说标题不能为空');
      return Promise.reject(new Error('小说标题不能为空'));
    }

    try {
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
      return Promise.resolve(newNovel);
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
      return Promise.reject(error);
    }
  };

  // 更新小说
  const updateNovel = async (updatedNovel: Novel) => {
    try {
      setNovels(prev => prev.map(novel => 
        novel.id === updatedNovel.id ? updatedNovel : novel
      ));
      return Promise.resolve(updatedNovel);
    } catch (error) {
      console.error('更新小说失败:', error);
      toast.error('更新小说失败');
      return Promise.reject(error);
    }
  };

  // 删除小说
  const deleteNovel = async (id: string) => {
    try {
      setNovels(prev => prev.filter(novel => novel.id !== id));
      
      // 如果删除的是当前选中的小说，清除currentNovelId
      if (currentNovelId === id) {
        setCurrentNovelId(null);
      }
      
      return Promise.resolve();
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
      return Promise.reject(error);
    }
  };

  // 选择小说
  const selectNovel = (id: string) => {
    setCurrentNovelId(id);
  };

  // 从Supabase加载小说
  const loadFromSupabase = async () => {
    // 模拟从Supabase加载
    // 在实际应用中，这里应该调用API获取云端数据
    return Promise.resolve();
  };

  // 清除本地存储
  const clearLocalStorage = () => {
    try {
      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      setNovels([]);
      setCurrentNovelId(null);
      return true;
    } catch (error) {
      console.error('清除本地存储失败:', error);
      return false;
    }
  };

  // 添加章节
  const addChapter = async (novelId: string, title: string, content: string) => {
    try {
      const newChapter = {
        id: `chapter-${Date.now()}`,
        title,
        content,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setNovels(prev => prev.map(novel => 
        novel.id === novelId 
          ? { 
              ...novel, 
              chapters: [...novel.chapters, newChapter],
              updatedAt: new Date()
            } 
          : novel
      ));

      return Promise.resolve();
    } catch (error) {
      console.error('添加章节失败:', error);
      toast.error('添加章节失败');
      return Promise.reject(error);
    }
  };

  // 更新章节
  const updateChapter = async (novelId: string, chapterId: string, title: string, content: string) => {
    try {
      setNovels(prev => prev.map(novel => 
        novel.id === novelId 
          ? { 
              ...novel, 
              chapters: novel.chapters.map(chapter => 
                chapter.id === chapterId 
                  ? { ...chapter, title, content, updatedAt: new Date() } 
                  : chapter
              ),
              updatedAt: new Date()
            } 
          : novel
      ));

      return Promise.resolve();
    } catch (error) {
      console.error('更新章节失败:', error);
      toast.error('更新章节失败');
      return Promise.reject(error);
    }
  };

  // 删除章节
  const deleteChapter = async (novelId: string, chapterId: string) => {
    try {
      setNovels(prev => prev.map(novel => 
        novel.id === novelId 
          ? { 
              ...novel, 
              chapters: novel.chapters.filter(chapter => chapter.id !== chapterId),
              updatedAt: new Date()
            } 
          : novel
      ));

      return Promise.resolve();
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
      return Promise.reject(error);
    }
  };

  return (
    <AiContext.Provider
      value={{
        novels,
        currentNovel,
        createNovel,
        updateNovel,
        deleteNovel,
        selectNovel,
        loadFromSupabase,
        clearLocalStorage,
        addChapter,
        updateChapter,
        deleteChapter,
      }}
    >
      {children}
    </AiContext.Provider>
  );
};

// 自定义Hook
export const useAi = () => {
  const context = useContext(AiContext);
  if (context === undefined) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
};
