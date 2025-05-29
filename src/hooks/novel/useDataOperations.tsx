
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

export function useDataOperations() {
  // 安全的清除功能，创建最终备份
  const clearLocalStorage = (): boolean => {
    try {
      // 创建备份
      const novelsData = localStorage.getItem('novels');
      if (novelsData) {
        const timestamp = new Date().toISOString();
        localStorage.setItem('novels_final_backup', novelsData);
        localStorage.setItem('novels_final_backup_timestamp', timestamp);
        console.info('已创建最终备份');
      }
      
      // 清除数据
      localStorage.removeItem('novels');
      console.info('本地数据已清除');
      return true;
    } catch (error) {
      console.error('清除本地数据失败:', error);
      return false;
    }
  };

  // 安全的合并逻辑
  const mergeNovels = (novels: Novel[], cloudNovels: Novel[]): Novel[] => {
    try {
      console.info('开始合并小说数据');
      console.info('本地小说数量:', novels.length);
      console.info('云端小说数量:', cloudNovels.length);
      
      const mergedNovels = [...cloudNovels];
      
      // 合并本地独有的小说
      novels.forEach(localNovel => {
        const cloudNovel = cloudNovels.find(cn => cn.title === localNovel.title);
        if (!cloudNovel) {
          mergedNovels.push(localNovel);
        }
      });
      
      console.info('合并完成，最终小说数量:', mergedNovels.length);
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      return novels;
    }
  };

  return {
    clearLocalStorage,
    mergeNovels
  };
}
