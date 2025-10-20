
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
      const timestamp = new Date().toISOString();
      const novelsData = JSON.stringify(novelsToSave);
      
      // 保存到主存储
      localStorage.setItem('novels', novelsData);
      
      // 同时创建备份（防止数据丢失）
      localStorage.setItem('novels_backup', novelsData);
      localStorage.setItem('novels_backup_timestamp', timestamp);
      
      // 触发自定义事件通知其他组件数据已更新
      window.dispatchEvent(new CustomEvent('novelsUpdated', { 
        detail: { novels: novelsToSave } 
      }));
      
      console.log('小说数据已保存到 localStorage 并触发更新事件，数量:', novelsToSave.length);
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
      // 清除主存储和所有备份
      const keysToRemove = [
        'novels',
        'novels_backup',
        'novels_safe_backup',
        'novels_emergency_backup',
        'novels_final_backup',
        'novels_premerge_backup',
        'currentNovelId'
      ];
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // 同时清除时间戳
      const timestampKeys = keysToRemove
        .filter(k => k.includes('novels'))
        .map(k => `${k}_timestamp`);
      timestampKeys.forEach(key => localStorage.removeItem(key));
      
      setNovels([]);
      setCurrentNovelId(null);
      
      // 触发更新事件
      window.dispatchEvent(new CustomEvent('novelsUpdated', { 
        detail: { novels: [] } 
      }));
      
      console.log('已清除所有小说数据和备份');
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

  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    try {
      console.log('开始合并小说:', {
        cloudNovels: cloudNovels.length,
        localNovels: novels.length
      });
      
      const mergedNovels = [...novels];
      const existingIds = new Set(novels.map(novel => novel.id));
      const existingTitles = new Set(novels.map(novel => novel.title));
      
      // 处理云端小说
      cloudNovels.forEach(cloudNovel => {
        console.log('处理云端小说:', cloudNovel.title, cloudNovel.id);
        
        // 检查ID冲突
        const finalId = generateUniqueId(cloudNovel.id, existingIds);
        if (finalId !== cloudNovel.id) {
          console.log(`ID冲突，从 ${cloudNovel.id} 更改为 ${finalId}`);
        }
        
        // 检查标题冲突
        let finalTitle = cloudNovel.title;
        let titleCounter = 1;
        while (existingTitles.has(finalTitle)) {
          finalTitle = `${cloudNovel.title} (${titleCounter})`;
          titleCounter++;
        }
        
        if (finalTitle !== cloudNovel.title) {
          console.log(`标题冲突，从 "${cloudNovel.title}" 更改为 "${finalTitle}"`);
        }
        
        // 创建最终的小说对象
        const finalNovel: Novel = {
          ...cloudNovel,
          id: finalId,
          title: finalTitle,
          updatedAt: new Date() // 标记为最新更新
        };
        
        // 添加到合并列表
        mergedNovels.push(finalNovel);
        existingIds.add(finalId);
        existingTitles.add(finalTitle);
        
        console.log('成功添加小说:', finalTitle);
      });
      
      console.log('合并完成，总小说数:', mergedNovels.length);
      
      // 更新状态和存储
      setNovels(mergedNovels);
      saveNovelsToStorage(mergedNovels);
      
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      return novels;
    }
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
