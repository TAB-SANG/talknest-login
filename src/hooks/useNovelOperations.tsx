import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/contexts/AiContext';

export function useNovelOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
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
      outline: {
        id: 'outline-' + Date.now(),
        title: '大纲',
        content: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    };
    
    setNovels(prev => [newNovel, ...prev]);
    return Promise.resolve();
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
    
    return Promise.resolve();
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
    
    return Promise.resolve();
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

  const createOutline = async (novelId: string, content: string) => {
    const outlineChapter: NovelChapter = {
      id: 'outline-' + Date.now(),
      title: '大纲',
      content,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setNovels(prev => prev.map(novel => 
      novel.id === novelId ? 
        { 
          ...novel, 
          outline: outlineChapter,
          updatedAt: new Date()
        } : 
        novel
    ));
    
    return Promise.resolve();
  };

  const updateOutline = async (novelId: string, content: string) => {
    setNovels(prev => prev.map(novel => 
      novel.id === novelId && novel.outline ? 
        { 
          ...novel, 
          outline: {
            ...novel.outline,
            content,
            updatedAt: new Date()
          },
          updatedAt: new Date()
        } : 
        novel
    ));
    
    return Promise.resolve();
  };

  return {
    createNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    createOutline,
    updateOutline
  };
}
