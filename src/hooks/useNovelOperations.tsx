
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/contexts/AiContext';

export function useNovelOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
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

  const addChapter = async (novelId: string, title: string, content: string) => {
    try {
      if (!novelId) {
        throw new Error('小说ID不能为空');
      }

      const novelExists = novels.some(novel => novel.id === novelId);
      if (!novelExists) {
        throw new Error('找不到指定的小说');
      }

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
      
      return Promise.resolve(newChapter);
    } catch (error) {
      console.error('添加章节失败:', error);
      toast.error('添加章节失败');
      return Promise.reject(error);
    }
  };

  const updateChapter = async (novelId: string, chapterId: string, title: string, content: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

      const novel = novels.find(novel => novel.id === novelId);
      if (!novel) {
        throw new Error('找不到指定的小说');
      }

      const chapterExists = novel.chapters.some(chapter => chapter.id === chapterId);
      if (!chapterExists) {
        throw new Error('找不到指定的章节');
      }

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
      
      return Promise.resolve();
    } catch (error) {
      console.error('更新章节失败:', error);
      toast.error('更新章节失败');
      return Promise.reject(error);
    }
  };

  const deleteChapter = async (novelId: string, chapterId: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

      const novel = novels.find(novel => novel.id === novelId);
      if (!novel) {
        throw new Error('找不到指定的小说');
      }

      const chapterExists = novel.chapters.some(chapter => chapter.id === chapterId);
      if (!chapterExists) {
        throw new Error('找不到指定的章节');
      }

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
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
      return Promise.reject(error);
    }
  };

  const moveChapterUp = async (novelId: string, chapterId: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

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
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
      return Promise.reject(error);
    }
  };

  const moveChapterDown = async (novelId: string, chapterId: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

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
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
      return Promise.reject(error);
    }
  };

  // 删除小说
  const deleteNovel = async (novelId: string) => {
    try {
      if (!novelId) {
        throw new Error('小说ID不能为空');
      }

      const novelExists = novels.some(novel => novel.id === novelId);
      if (!novelExists) {
        throw new Error('找不到指定的小说');
      }

      setNovels(prev => prev.filter(novel => novel.id !== novelId));
      return Promise.resolve();
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
      return Promise.reject(error);
    }
  };

  return {
    createNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    deleteNovel
  };
}
