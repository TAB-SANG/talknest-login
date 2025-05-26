
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/types/novel';

export function useChapterOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const addChapter = async (novelId: string, title: string, content: string): Promise<NovelChapter> => {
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
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      setNovels(prev => prev.map(novel => 
        novel.id === novelId ? 
          { 
            ...novel, 
            chapters: [...novel.chapters, newChapter],
            updatedAt: new Date().toISOString()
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
                { ...chapter, title, content, updatedAt: new Date().toISOString() } : 
                chapter
            ),
            updatedAt: new Date().toISOString()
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
            updatedAt: new Date().toISOString()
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

  return {
    addChapter,
    updateChapter,
    deleteChapter
  };
}
