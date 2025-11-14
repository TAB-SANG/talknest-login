
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { NovelFileService } from '@/services/NovelFileService';
import { useAsyncStorage } from './useAsyncStorage';

export function useNovelStorage() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(null);
  const { asyncSave, syncSave } = useAsyncStorage();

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

  const saveNovelsToStorage = (novelsToSave: Novel[], immediate = false) => {
    try {
      const novelsData = JSON.stringify(novelsToSave);
      
      // 使用异步保存优化性能，除非需要立即保存
      if (immediate) {
        localStorage.setItem('novels', novelsData);
        console.log('[同步] 小说数据已保存到 localStorage，数量:', novelsToSave.length);
      } else {
        asyncSave('novels', novelsData);
        console.log('[异步队列] 小说数据已加入保存队列，数量:', novelsToSave.length);
      }
      
      // 触发自定义事件通知其他组件数据已更新
      window.dispatchEvent(new CustomEvent('novelsUpdated', { 
        detail: { novels: novelsToSave } 
      }));
      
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
      // 确保清除前先同步保存队列
      syncSave();
      
      // 只清除主存储
      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      
      setNovels([]);
      setCurrentNovelId(null);
      
      // 触发更新事件
      window.dispatchEvent(new CustomEvent('novelsUpdated', { 
        detail: { novels: [] } 
      }));
      
      console.log('已清除所有小说数据');
      return true;
    } catch (error) {
      console.error('清除本地存储失败:', error);
      return false;
    }
  };

  const generateUniqueId = (baseId: string, existingIds: Set<string>): string => {
    if (!existingIds.has(baseId)) {
      return baseId;
    }
    
    let counter = 1;
    let newId = `${baseId}-${counter}`;
    while (existingIds.has(newId)) {
      counter++;
      newId = `${baseId}-${counter}`;
    }
    return newId;
  };

  // 禁用自动合并功能 - 只通过手动"加载到库"按钮触发
  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    console.warn('mergeNovels 已禁用自动合并，请使用云端文件管理器的"加载到库"按钮');
    return novels; // 不做任何合并，直接返回当前本地小说
  };

  const updateNovels = (newNovels: Novel[]) => {
    console.log('更新小说数据，数量:', newNovels.length);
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
