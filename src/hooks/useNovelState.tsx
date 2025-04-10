
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';

export function useNovelState() {
  // 使用单一的存储键来避免数据重复
  const STORAGE_KEY = 'novels';
  const CURRENT_NOVEL_KEY = 'currentNovelId';

  const [novels, setNovels] = useState<Novel[]>(() => {
    // 从localStorage加载小说数据
    const saved = localStorage.getItem(STORAGE_KEY);
    
    try {
      if (saved) {
        const parsedNovels = JSON.parse(saved);
        console.log('加载的小说:', parsedNovels);
        
        // 过滤掉带有"这天"标题的小说
        const filteredNovels = parsedNovels.filter((novel: Novel) => 
          !novel.title.includes('这天')
        );
        
        // 如果过滤掉了一些小说，需要立即保存回localStorage
        if (filteredNovels.length !== parsedNovels.length) {
          console.log('已过滤掉旧版本小说，剩余小说数量:', filteredNovels.length);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredNovels));
        }
        
        return filteredNovels;
      }
    } catch (error) {
      console.error('解析小说数据失败:', error);
    }
    
    return [];
  });
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    return localStorage.getItem(CURRENT_NOVEL_KEY);
  });

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 存储小说到localStorage，确保只使用单一存储位置
  useEffect(() => {
    console.log('保存小说数据:', novels);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(novels));
  }, [novels]);

  // 存储当前小说ID到localStorage
  useEffect(() => {
    if (currentNovelId) {
      localStorage.setItem(CURRENT_NOVEL_KEY, currentNovelId);
    } else {
      localStorage.removeItem(CURRENT_NOVEL_KEY);
    }
  }, [currentNovelId]);

  // 选择小说前验证该小说是否存在
  const selectNovel = (id: string) => {
    const novelExists = novels.some(novel => novel.id === id);
    if (novelExists) {
      setCurrentNovelId(id);
    } else {
      console.warn(`选择的小说ID ${id} 不存在`);
      // 如果选择的小说不存在，清除当前选择
      setCurrentNovelId(null);
    }
  };

  // 提供清理本地存储的方法
  const clearLocalStorage = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CURRENT_NOVEL_KEY);
    setNovels([]);
    setCurrentNovelId(null);
  };

  return {
    novels,
    setNovels,
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage
  };
}
