
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { NovelFileService } from '@/services/NovelFileService';
import { migrateToUuidFormat } from './useDataMigration';
import { useDataBackup } from './useDataBackup';
import { useDataOperations } from './useDataOperations';

export function useNovelStorage() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(null);

  const { createMultiLayerBackup, smartDataRecovery } = useDataBackup();
  const { clearLocalStorage: clearData, mergeNovels: mergeData } = useDataOperations();

  // 简化的数据验证 - 只检查基本结构
  const isValidNovel = (item: any): boolean => {
    return item && 
           typeof item === 'object' && 
           item.id && 
           item.title && 
           Array.isArray(item.chapters);
  };

  // 简化的数据修复
  const fixNovelData = (novel: any): Novel | null => {
    if (!isValidNovel(novel)) return null;
    
    return {
      id: novel.id,
      title: novel.title,
      description: novel.description || '',
      summary: novel.summary || '',
      tags: Array.isArray(novel.tags) ? novel.tags : [],
      chapters: Array.isArray(novel.chapters) ? novel.chapters.map((chapter: any) => ({
        id: chapter.id || '',
        title: chapter.title || '未命名章节',
        content: chapter.content || '',
        createdAt: chapter.createdAt ? new Date(chapter.createdAt) : new Date(),
        updatedAt: chapter.updatedAt ? new Date(chapter.updatedAt) : new Date()
      })) : [],
      createdAt: novel.createdAt ? new Date(novel.createdAt) : new Date(),
      updatedAt: novel.updatedAt ? new Date(novel.updatedAt) : new Date()
    };
  };

  // 只在组件挂载时加载一次数据
  useEffect(() => {
    const loadNovels = () => {
      try {
        const storedNovels = localStorage.getItem('novels');
        const storedCurrentNovelId = localStorage.getItem('currentNovelId');
        
        if (storedNovels) {
          const parsedData = JSON.parse(storedNovels);
          
          if (Array.isArray(parsedData)) {
            // 简化的数据处理
            const validNovels: Novel[] = [];
            parsedData.forEach(item => {
              const fixedNovel = fixNovelData(item);
              if (fixedNovel) {
                validNovels.push(fixedNovel);
              }
            });
            
            // ID格式迁移
            const migratedNovels = migrateToUuidFormat(validNovels);
            
            setNovels(migratedNovels);
            
            // 验证当前选中的小说ID
            if (storedCurrentNovelId) {
              const currentNovelExists = migratedNovels.some(novel => novel.id === storedCurrentNovelId);
              if (currentNovelExists) {
                setCurrentNovelId(storedCurrentNovelId);
              } else {
                localStorage.removeItem('currentNovelId');
                setCurrentNovelId(null);
              }
            }
            
            // 如果数据有变化，保存回localStorage
            if (JSON.stringify(migratedNovels) !== JSON.stringify(parsedData)) {
              localStorage.setItem('novels', JSON.stringify(migratedNovels));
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
      createMultiLayerBackup(novelsToSave);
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
    const success = clearData();
    if (success) {
      setNovels([]);
      setCurrentNovelId(null);
    }
    return success;
  };

  const restoreFromBackup = () => {
    try {
      const recoveredNovels = smartDataRecovery();
      if (recoveredNovels.length > 0) {
        setNovels(recoveredNovels);
        saveNovelsToStorage(recoveredNovels);
        return true;
      }
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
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
    restoreFromBackup,
    saveNovelsToStorage
  };
}
