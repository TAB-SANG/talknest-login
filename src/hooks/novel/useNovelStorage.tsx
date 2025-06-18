
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { NovelFileService } from '@/services/NovelFileService';

export function useNovelStorage() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(null);

  // 只在组件挂载时加载一次数据
  useEffect(() => {
    const loadNovels = () => {
      try {
        const storedNovels = localStorage.getItem('novels');
        const storedCurrentNovelId = localStorage.getItem('currentNovelId');
        
        if (storedNovels) {
          const parsedData = JSON.parse(storedNovels);
          
          if (Array.isArray(parsedData)) {
            setNovels(parsedData);
            
            // 验证当前选中的小说ID
            if (storedCurrentNovelId) {
              const currentNovelExists = parsedData.some(novel => novel.id === storedCurrentNovelId);
              if (currentNovelExists) {
                setCurrentNovelId(storedCurrentNovelId);
              } else {
                localStorage.removeItem('currentNovelId');
                setCurrentNovelId(null);
              }
            }
          }
        }
      } catch (error) {
        console.error('加载小说数据失败:', error);
        setNovels([]);
      }
    };

    loadNovels();
  }, []); // 只在组件挂载时执行一次

  const currentNovel = novels.find(novel => novel.id === currentNovelId) || null;

  const saveNovelsToStorage = (novelsToSave: Novel[]) => {
    try {
      localStorage.setItem('novels', JSON.stringify(novelsToSave));
      return true;
    } catch (error) {
      console.error('保存到 localStorage 失败:', error);
      return false;
    }
  };

  const handleFileSystemStorage = (isFileSystemEnabled: boolean) => {
    if (isFileSystemEnabled && novels.length > 0) {
      try {
        for (const novel of novels) {
          NovelFileService.saveNovel(novel);
        }
      } catch (error) {
        console.error('Error saving novels to file system:', error);
      }
    }
  };

  const selectNovel = (id: string) => {
    const novelExists = novels.some(novel => novel.id === id);
    if (!novelExists) {
      console.error('尝试选择不存在的小说:', id);
      return;
    }
    
    setCurrentNovelId(id);
    localStorage.setItem('currentNovelId', id);
  };

  const clearLocalStorage = (): boolean => {
    try {
      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      setNovels([]);
      setCurrentNovelId(null);
      return true;
    } catch (error) {
      console.error('清除本地存储失败:', error);
      return false;
    }
  };

  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    try {
      const mergedNovels = [...cloudNovels];
      
      // 添加本地独有的小说
      novels.forEach(localNovel => {
        const existsInCloud = cloudNovels.some(cloudNovel => cloudNovel.id === localNovel.id);
        if (!existsInCloud) {
          mergedNovels.push(localNovel);
        }
      });
      
      setNovels(mergedNovels);
      saveNovelsToStorage(mergedNovels);
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      return novels;
    }
  };

  const updateNovels = (newNovels: Novel[]) => {
    setNovels(newNovels);
    saveNovelsToStorage(newNovels);
  };

  return {
    novels,
    setNovels: updateNovels,
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage,
    mergeNovels,
    handleFileSystemStorage,
    saveNovelsToStorage
  };
}
