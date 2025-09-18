import { toast } from 'sonner';
import { Novel } from '@/types/novel';

export function useChapterOrder(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const moveChapterUp = async (novelId: string, chapterId: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        return {
          ...novel,
          volumes: novel.volumes.map(volume => {
            const chapters = [...volume.chapters];
            const index = chapters.findIndex(chapter => chapter.id === chapterId);
            
            if (index <= 0) return volume; // 如果是第一章，无法上移
            
            // 交换位置
            [chapters[index], chapters[index - 1]] = [chapters[index - 1], chapters[index]];
            
            return {
              ...volume,
              chapters,
              updatedAt: new Date()
            };
          }),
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
        
        return {
          ...novel,
          volumes: novel.volumes.map(volume => {
            const chapters = [...volume.chapters];
            const index = chapters.findIndex(chapter => chapter.id === chapterId);
            
            if (index < 0 || index >= chapters.length - 1) return volume; // 如果是最后一章，无法下移
            
            // 交换位置
            [chapters[index], chapters[index + 1]] = [chapters[index + 1], chapters[index]];
            
            return {
              ...volume,
              chapters,
              updatedAt: new Date()
            };
          }),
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

  return {
    moveChapterUp,
    moveChapterDown
  };
}
