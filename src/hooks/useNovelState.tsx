
import { useState, useEffect } from 'react';
import { Novel } from '@/contexts/AiContext';
import { toast } from 'sonner';

export function useNovelState() {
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

  // 存储小说到localStorage
  useEffect(() => {
    try {
      console.info('保存小说数据:', novels);
      localStorage.setItem('novels', JSON.stringify(novels));
    } catch (error) {
      console.error('Error saving novels to localStorage:', error);
      toast.error('小说数据保存失败');
    }
  }, [novels]);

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

  // 合并小说数据，避免覆盖
  const mergeNovels = (cloudNovels: Novel[]) => {
    // 使用Map来快速查找已有小说
    const novelMap = new Map(novels.map(novel => [novel.id, novel]));
    
    // 添加或更新来自云端的小说
    cloudNovels.forEach(cloudNovel => {
      // 判断本地是否已有此小说
      const localNovel = novelMap.get(cloudNovel.id);
      
      // 如果本地没有或云端版本更新，则使用云端版本
      if (!localNovel || new Date(cloudNovel.updatedAt) > new Date(localNovel.updatedAt)) {
        novelMap.set(cloudNovel.id, cloudNovel);
      }
    });
    
    // 转换回数组并按更新时间排序
    const mergedNovels = Array.from(novelMap.values()).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    
    setNovels(mergedNovels);
    return mergedNovels;
  };

  return {
    novels,
    setNovels,
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage,
    mergeNovels
  };
}
