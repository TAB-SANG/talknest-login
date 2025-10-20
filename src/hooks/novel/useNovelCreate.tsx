
import { toast } from 'sonner';
import { Novel } from '@/types/novel';

export function useNovelCreate(
  novels: Novel[], 
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>,
  saveNovelsToStorage: (novels: Novel[]) => boolean
) {
  const createNovel = async (title: string, description: string, additionalData?: Partial<Novel>): Promise<Novel> => {
    try {
      const newNovel: Novel = {
        id: crypto.randomUUID(),
        title,
        description,
        chapters: [],
        summary: '',
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        ...additionalData, // 允许传入额外数据（如封面、章节等）
      };

      const updatedNovels = [...novels, newNovel];
      setNovels(updatedNovels);
      saveNovelsToStorage(updatedNovels);
      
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
      console.info('开始删除小说:', novelId);
      const updatedNovels = novels.filter(novel => novel.id !== novelId);
      
      // 立即更新状态
      setNovels(updatedNovels);
      
      // 统一保存到存储（会触发事件通知）
      const saved = saveNovelsToStorage(updatedNovels);
      
      if (saved) {
        console.info('小说删除成功，剩余小说数量:', updatedNovels.length);
        toast.success('小说已删除');
      } else {
        throw new Error('保存删除结果失败');
      }
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
      throw error;
    }
  };

  return { createNovel, deleteNovel };
}
