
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

  // 加载小说数据并进行ID格式迁移
  useEffect(() => {
    try {
      const storedNovels = localStorage.getItem('novels');
      if (storedNovels) {
        const parsedNovels: Novel[] = JSON.parse(storedNovels);
        
        // 进行ID格式迁移
        const migratedNovels = migrateToUuidFormat(parsedNovels);
        
        // 如果有迁移发生，保存回localStorage
        if (JSON.stringify(migratedNovels) !== JSON.stringify(parsedNovels)) {
          console.info('检测到非UUID格式的ID，正在迁移...');
          localStorage.setItem('novels', JSON.stringify(migratedNovels));
        }
        
        setNovels(migratedNovels);
        console.info('已加载小说数据:', migratedNovels.length, '本小说');
      }
    } catch (error) {
      console.error('加载小说数据失败:', error);
      setNovels([]);
    }
  }, []);

  const currentNovel = novels.find(novel => novel.id === currentNovelId) || null;

  // 增强的数据保存 - 每次都创建多层备份
  useEffect(() => {
    if (novels.length > 0) {
      // 立即保存到 localStorage，确保数据持久化
      try {
        localStorage.setItem('novels', JSON.stringify(novels));
        console.log('小说数据已保存到 localStorage:', novels.length, '本');
      } catch (error) {
        console.error('保存到 localStorage 失败:', error);
      }
      
      // 创建备份
      createMultiLayerBackup(novels);
    }
  }, [novels, createMultiLayerBackup]);

  // 处理文件系统存储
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
    console.info('选中小说:', id);
  };

  const clearLocalStorage = (): boolean => {
    const success = clearData();
    if (success) {
      setNovels([]);
      setCurrentNovelId(null);
    }
    return success;
  };

  // 增强的数据恢复功能
  const restoreFromBackup = () => {
    try {
      const recoveredNovels = smartDataRecovery();
      if (recoveredNovels.length > 0) {
        setNovels(recoveredNovels);
        // 恢复后立即创建新的备份
        createMultiLayerBackup(recoveredNovels);
        return true;
      }
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
      return false;
    }
  };

  // 安全的合并逻辑 - 确保数据一致性
  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    try {
      // 确保云端数据也是UUID格式
      const migratedCloudNovels = migrateToUuidFormat(cloudNovels);
      console.log('准备合并小说数据，云端:', migratedCloudNovels.length, '本，本地:', novels.length, '本');
      
      // 创建新的合并后的数组，避免重复
      const mergedNovels = [...migratedCloudNovels];
      
      // 添加本地独有的小说（不在云端的）
      novels.forEach(localNovel => {
        const existsInCloud = migratedCloudNovels.some(cloudNovel => cloudNovel.id === localNovel.id);
        if (!existsInCloud) {
          mergedNovels.push(localNovel);
        }
      });
      
      console.log('合并完成，总计:', mergedNovels.length, '本小说');
      
      setNovels(mergedNovels);
      
      // 立即保存到 localStorage
      try {
        localStorage.setItem('novels', JSON.stringify(mergedNovels));
        console.log('合并后数据已保存到 localStorage');
      } catch (error) {
        console.error('保存合并后数据失败:', error);
      }
      
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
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
    handleFileSystemStorage,
    restoreFromBackup
  };
}
