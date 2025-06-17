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

  // 过滤函数 - 确保只加载真正的小说数据
  const filterValidNovels = (data: any[]): Novel[] => {
    return data.filter(item => {
      // 确保是小说对象：必须有 chapters 属性且是数组
      const isValidNovel = item && 
                          typeof item === 'object' && 
                          item.id && 
                          item.title && 
                          Array.isArray(item.chapters) &&
                          !item.isGeneratedOutline && // 排除大纲数据
                          !item.outlineContent; // 排除大纲内容

      if (!isValidNovel && item) {
        console.log('过滤掉非小说数据:', {
          id: item.id,
          title: item.title || item.name,
          hasChapters: Array.isArray(item.chapters),
          isGeneratedOutline: item.isGeneratedOutline,
          hasOutlineContent: !!item.outlineContent
        });
      }

      return isValidNovel;
    });
  };

  // 加载小说数据并进行ID格式迁移
  useEffect(() => {
    try {
      const storedNovels = localStorage.getItem('novels');
      if (storedNovels) {
        const parsedData: any[] = JSON.parse(storedNovels);
        
        // 首先过滤出真正的小说数据
        const validNovels = filterValidNovels(parsedData);
        
        // 如果发现并过滤掉了非小说数据，立即清理存储
        if (validNovels.length !== parsedData.length) {
          console.log('发现并清理了', parsedData.length - validNovels.length, '个非小说数据');
          localStorage.setItem('novels', JSON.stringify(validNovels));
        }
        
        // 进行ID格式迁移
        const migratedNovels = migrateToUuidFormat(validNovels);
        
        // 如果有迁移发生，保存回localStorage
        if (JSON.stringify(migratedNovels) !== JSON.stringify(validNovels)) {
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
      // 在保存前再次确保数据的有效性
      const validNovels = filterValidNovels(novels);
      
      // 立即保存到 localStorage，确保数据持久化
      try {
        localStorage.setItem('novels', JSON.stringify(validNovels));
        console.log('小说数据已保存到 localStorage:', validNovels.length, '本');
        
        // 如果过滤掉了数据，更新state
        if (validNovels.length !== novels.length) {
          console.log('在保存时过滤掉了', novels.length - validNovels.length, '个无效数据');
          setNovels(validNovels);
          return;
        }
      } catch (error) {
        console.error('保存到 localStorage 失败:', error);
      }
      
      // 创建备份
      createMultiLayerBackup(validNovels);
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
      // 确保云端数据也是有效的小说数据
      const validCloudNovels = filterValidNovels(cloudNovels);
      const migratedCloudNovels = migrateToUuidFormat(validCloudNovels);
      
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
      
      // 最后再次过滤确保数据有效性
      const finalValidNovels = filterValidNovels(mergedNovels);
      
      console.log('合并完成，总计:', finalValidNovels.length, '本小说');
      
      setNovels(finalValidNovels);
      
      // 立即保存到 localStorage
      try {
        localStorage.setItem('novels', JSON.stringify(finalValidNovels));
        console.log('合并后数据已保存到 localStorage');
      } catch (error) {
        console.error('保存合并后数据失败:', error);
      }
      
      return finalValidNovels;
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
