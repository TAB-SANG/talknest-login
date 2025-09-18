
import { toast } from 'sonner';
import { Novel } from '@/types/novel';

export function useNovelCreate(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const createNovel = async (title: string, description: string): Promise<Novel> => {
    try {
      // 创建默认第一卷
      const defaultVolume = {
        id: crypto.randomUUID(),
        title: '第一卷',
        chapters: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const newNovel: Novel = {
        id: crypto.randomUUID(),
        title,
        description,
        volumes: [defaultVolume],
        summary: '',
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedNovels = [...novels, newNovel];
      setNovels(updatedNovels);
      
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('新小说创建成功:', { id: newNovel.id, title: newNovel.title });
      return newNovel;
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
      throw error;
    }
  };

  const deleteNovel = async (novelId: string): Promise<void> => {
    try {
      const updatedNovels = novels.filter(novel => novel.id !== novelId);
      setNovels(updatedNovels);
      
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('小说删除成功:', novelId);
    } catch (error) {
      console.error('删除小说失败:', error);
      throw error;
    }
  };

  return { createNovel, deleteNovel };
}
