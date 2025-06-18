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

  // 修复过滤函数 - 更宽松的小说数据验证
  const filterValidNovels = (data: any[]): Novel[] => {
    if (!Array.isArray(data)) {
      console.log('数据不是数组，返回空数组');
      return [];
    }

    return data.filter(item => {
      // 基本结构检查
      if (!item || typeof item !== 'object') {
        return false;
      }

      // 必须有小说的基本结构
      const hasNovelStructure = item.id && 
                               item.title && 
                               Array.isArray(item.chapters);

      if (!hasNovelStructure) {
        console.log('过滤掉非小说结构:', item.name || item.id);
        return false;
      }

      // 只排除明确的大纲标识 - 更宽松的检查
      const hasOutlineMarkers = item.isGeneratedOutline ||
                               item.rules ||
                               item.rule_name ||
                               item.parameters ||
                               item.chapter_cycle ||
                               (item.name && !item.title && item.name.includes('大纲'));

      if (hasOutlineMarkers) {
        console.log('过滤掉大纲数据:', item.title || item.name || item.id);
        return false;
      }

      // 检查文件名或标题是否明确包含大纲关键词
      const nameOrTitle = (item.title || item.name || '').toLowerCase();
      const hasOutlineKeywords = nameOrTitle.includes('大纲') ||
                                nameOrTitle.includes('outline') ||
                                nameOrTitle.includes('规则生成') ||
                                nameOrTitle.includes('generated outline');

      if (hasOutlineKeywords) {
        console.log('过滤掉包含大纲关键词的数据:', nameOrTitle);
        return false;
      }

      return true;
    });
  };

  // 加载小说数据
  useEffect(() => {
    let isMounted = true;
    
    const loadNovels = () => {
      try {
        const storedNovels = localStorage.getItem('novels');
        if (storedNovels && isMounted) {
          const parsedData: any[] = JSON.parse(storedNovels);
          
          // 使用修复后的过滤函数
          const validNovels = filterValidNovels(parsedData);
          
          // 进行ID格式迁移
          const migratedNovels = migrateToUuidFormat(validNovels);
          
          // 如果有迁移发生，保存回localStorage
          if (JSON.stringify(migratedNovels) !== JSON.stringify(validNovels)) {
            console.info('检测到非UUID格式的ID，正在迁移...');
            localStorage.setItem('novels', JSON.stringify(migratedNovels));
          }
          
          if (isMounted) {
            setNovels(migratedNovels);
            console.info('已加载小说数据:', migratedNovels.length, '本小说');
          }
        }

        // 加载当前选中的小说ID
        const currentId = localStorage.getItem('currentNovelId');
        if (currentId && isMounted) {
          setCurrentNovelId(currentId);
        }
      } catch (error) {
        console.error('加载小说数据失败:', error);
        if (isMounted) {
          setNovels([]);
        }
      }
    };

    loadNovels();

    return () => {
      isMounted = false;
    };
  }, []);

  const currentNovel = novels.find(novel => novel.id === currentNovelId) || null;

  // 数据保存 - 在保存前确保数据纯净
  useEffect(() => {
    if (novels.length > 0) {
      // 在保存前再次确保数据的有效性
      const validNovels = filterValidNovels(novels);
      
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
      
      // 减少备份频率
      const shouldBackup = novels.length % 5 === 0;
      if (shouldBackup) {
        createMultiLayerBackup(validNovels);
      }
    }
  }, [novels.length]);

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

  // 数据恢复功能
  const restoreFromBackup = () => {
    try {
      const recoveredNovels = smartDataRecovery();
      if (recoveredNovels.length > 0) {
        const validRecoveredNovels = filterValidNovels(recoveredNovels);
        setNovels(validRecoveredNovels);
        createMultiLayerBackup(validRecoveredNovels);
        return true;
      }
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
      return false;
    }
  };

  // 安全的合并逻辑
  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    try {
      const validCloudNovels = filterValidNovels(cloudNovels);
      const migratedCloudNovels = migrateToUuidFormat(validCloudNovels);
      
      console.log('准备合并小说数据，云端:', migratedCloudNovels.length, '本，本地:', novels.length, '本');
      
      const mergedNovels = [...migratedCloudNovels];
      
      novels.forEach(localNovel => {
        const existsInCloud = migratedCloudNovels.some(cloudNovel => cloudNovel.id === localNovel.id);
        if (!existsInCloud) {
          mergedNovels.push(localNovel);
        }
      });
      
      const finalValidNovels = filterValidNovels(mergedNovels);
      
      console.log('合并完成，总计:', finalValidNovels.length, '本小说');
      
      setNovels(finalValidNovels);
      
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
