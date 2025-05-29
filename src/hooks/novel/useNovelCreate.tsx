
import { toast } from 'sonner';
import { Novel } from '@/types/novel';

export function useNovelCreate(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const createNovel = async (title: string, description: string): Promise<Novel> => {
    try {
      // 使用crypto.randomUUID()生成标准UUID
      const newNovel: Novel = {
        id: crypto.randomUUID(), // 生成标准UUID格式
        title,
        description,
        chapters: [],
        summary: '',
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedNovels = [...novels, newNovel];
      setNovels(updatedNovels);
      
      // 保存到localStorage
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
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('小说删除成功:', novelId);
    } catch (error) {
      console.error('删除小说失败:', error);
      throw error;
    }
  };

  return { createNovel, deleteNovel };
}
