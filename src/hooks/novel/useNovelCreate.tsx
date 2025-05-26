
import { toast } from 'sonner';
import { Novel } from '@/types/novel';

export function useNovelCreate(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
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
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      setNovels(prev => [newNovel, ...prev]);
      return Promise.resolve(newNovel);
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
      return Promise.reject(error);
    }
  };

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
    deleteNovel
  };
}
