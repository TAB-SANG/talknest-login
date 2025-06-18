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

  // 更加保守的小说验证函数 - 只过滤明确的无效数据
  const filterValidNovels = (data: any[]): Novel[] => {
    if (!Array.isArray(data)) {
      console.log('数据不是数组，返回空数组');
      return [];
    }

    return data.filter(item => {
      // 基本结构检查 - 必须有id和title
      if (!item || typeof item !== 'object' || !item.id || !item.title) {
        console.log('过滤掉无效结构:', item?.title || item?.id || '未知');
        return false;
      }

      // 确保chapters属性存在并且是数组
      if (!Array.isArray(item.chapters)) {
        console.log('修复小说章节数组:', item.title);
        item.chapters = [];
      }

      // 只过滤非常明确的大纲数据 - 使用更严格的条件
      const hasMultipleOutlineProps = [
        item.hasOwnProperty('rules') && item.rules,
        item.hasOwnProperty('isGeneratedOutline') && item.isGeneratedOutline,
        item.hasOwnProperty('rule_name') && item.rule_name,
        item.hasOwnProperty('parameters') && item.parameters,
        item.hasOwnProperty('chapter_cycle') && item.chapter_cycle
      ].filter(Boolean).length >= 2; // 至少有2个大纲特有属性

      if (hasMultipleOutlineProps) {
        console.log('过滤掉确认的大纲数据:', item.title);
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
          console.log('从localStorage加载原始数据:', parsedData.length, '项');
          
          const validNovels = filterValidNovels(parsedData);
          console.log('过滤后有效小说:', validNovels.length, '本');
          
          // 进行ID格式迁移
          const migratedNovels = migrateToUuidFormat(validNovels);
          
          if (isMounted) {
            setNovels(migratedNovels);
            console.info('已加载小说数据:', migratedNovels.length, '本小说');
          }
        }

        // 加载当前选中的小说ID
        const currentId = localStorage.getItem('currentNovelId');
        if (currentId && isMounted) {
          setCurrentNovelId(currentId);
          console.log('加载当前选中的小说ID:', currentId);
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

  // 数据保存 - 确保不会意外删除新建小说
  useEffect(() => {
    if (novels.length > 0) {
      try {
        localStorage.setItem('novels', JSON.stringify(novels));
        console.log('小说数据已保存到 localStorage:', novels.length, '本');
      } catch (error) {
        console.error('保存到 localStorage 失败:', error);
      }
      
      // 定期备份
      if (novels.length % 3 === 0) {
        createMultiLayerBackup(novels);
      }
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
    console.log('选择小说:', id);
    const novel = novels.find(n => n.id === id);
    if (novel) {
      console.log('找到小说:', novel.title);
      setCurrentNovelId(id);
    } else {
      console.error('未找到ID为', id, '的小说，可用小说:', novels.map(n => ({ id: n.id, title: n.title })));
    }
  };

  const clearLocalStorage = (): boolean => {
    const success = clearData();
    if (success) {
      setNovels([]);
      setCurrentNovelId(null);
    }
    return success;
  };

  // 修复的数据恢复功能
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

  // 更安全的合并逻辑 - 确保不会丢失本地数据
  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    try {
      const validCloudNovels = filterValidNovels(cloudNovels);
      const migratedCloudNovels = migrateToUuidFormat(validCloudNovels);
      
      console.log('准备合并小说数据，云端:', migratedCloudNovels.length, '本，本地:', novels.length, '本');
      
      // 创建合并前备份
      if (novels.length > 0) {
        createMultiLayerBackup(novels);
      }
      
      // 更保守的合并策略：保留所有本地小说，只添加云端新增的
      const mergedMap = new Map<string, Novel>();
      
      // 首先添加所有本地小说
      novels.forEach(novel => {
        mergedMap.set(novel.id, novel);
      });
      
      // 然后添加云端不存在于本地的小说
      migratedCloudNovels.forEach(cloudNovel => {
        if (!mergedMap.has(cloudNovel.id)) {
          mergedMap.set(cloudNovel.id, cloudNovel);
        } else {
          // 如果存在，比较更新时间，选择更新的版本
          const localNovel = mergedMap.get(cloudNovel.id)!;
          const cloudTime = new Date(cloudNovel.updatedAt).getTime();
          const localTime = new Date(localNovel.updatedAt).getTime();
          
          if (cloudTime > localTime) {
            mergedMap.set(cloudNovel.id, cloudNovel);
          }
        }
      });
      
      const finalNovels = Array.from(mergedMap.values());
      
      console.log('合并完成，总计:', finalNovels.length, '本小说');
      
      setNovels(finalNovels);
      
      try {
        localStorage.setItem('novels', JSON.stringify(finalNovels));
        console.log('合并后数据已保存到 localStorage');
      } catch (error) {
        console.error('保存合并后数据失败:', error);
      }
      
      return finalNovels;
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
