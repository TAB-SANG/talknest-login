
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { NovelFileService } from '@/services/NovelFileService';

export function useNovelStorage() {
  // 使用函数初始化以避免重复从localStorage读取
  const [novels, setNovels] = useState<Novel[]>(() => {
    try {
      const saved = localStorage.getItem('novels');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error loading novels from localStorage:', error);
      // 出错时返回空数组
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

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 存储小说到localStorage和文件系统(如果启用)
  useEffect(() => {
    try {
      console.info('保存小说数据:', novels);
      localStorage.setItem('novels', JSON.stringify(novels));
    } catch (error) {
      console.error('Error saving novels to localStorage:', error);
      toast.error('小说数据保存失败');
    }
  }, [novels]);

  // 处理文件系统存储
  const handleFileSystemStorage = async (isFileSystemEnabled: boolean) => {
    if (isFileSystemEnabled && novels.length > 0) {
      try {
        for (const novel of novels) {
          await NovelFileService.saveNovel(novel);
        }
      } catch (error) {
        console.error('Error saving novels to file system:', error);
      }
    }
  };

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

  const selectNovel = (id: string) => {
    setCurrentNovelId(id);
  };

  // 清除本地存储的小说数据
  const clearLocalStorage = () => {
    try {
      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      setNovels([]);
      setCurrentNovelId(null);
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      toast.error('清除本地数据失败');
      return false;
    }
  };

  // 合并小说数据，优化合并逻辑，更精确地处理冲突
  const mergeNovels = (cloudNovels: Novel[]) => {
    try {
      if (!cloudNovels || cloudNovels.length === 0) {
        console.info('云端没有小说数据，保留本地数据');
        return novels;
      }
      
      // 使用Map来快速查找已有小说
      const novelMap = new Map(novels.map(novel => [novel.id, novel]));
      
      // 添加或更新来自云端的小说
      cloudNovels.forEach(cloudNovel => {
        // 判断本地是否已有此小说
        const localNovel = novelMap.get(cloudNovel.id);
        
        if (!localNovel) {
          // 本地没有此小说，直接添加
          console.info(`添加云端小说: ${cloudNovel.title} (ID: ${cloudNovel.id})`);
          novelMap.set(cloudNovel.id, cloudNovel);
        } else {
          // 本地已有此小说，比较更新时间
          const cloudUpdateTime = new Date(cloudNovel.updatedAt).getTime();
          const localUpdateTime = new Date(localNovel.updatedAt).getTime();
          
          if (cloudUpdateTime > localUpdateTime) {
            // 云端版本更新，使用云端版本
            console.info(`更新小说: ${cloudNovel.title} (ID: ${cloudNovel.id})，云端版本更新`);
            novelMap.set(cloudNovel.id, cloudNovel);
          } else {
            // 本地版本更新或相同，保留本地版本
            console.info(`保留小说: ${localNovel.title} (ID: ${localNovel.id})，本地版本更新或相同`);
          }
        }
      });
      
      // 转换回数组并按更新时间排序
      const mergedNovels = Array.from(novelMap.values()).sort((a, b) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      
      setNovels(mergedNovels);
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      toast.error('合并云端和本地数据失败');
      return novels;
    }
  };

  return {
    novels,
    setNovels,
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage,
    mergeNovels,
    handleFileSystemStorage
  };
}
