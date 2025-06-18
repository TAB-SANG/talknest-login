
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

  // 严格的过滤函数 - 确保只加载真正的小说数据，完全排除大纲
  const filterValidNovels = (data: any[]): Novel[] => {
    return data.filter(item => {
      // 检查是否是有效的小说对象
      const hasValidNovelStructure = item && 
                                   typeof item === 'object' && 
                                   item.id && 
                                   item.title && 
                                   Array.isArray(item.chapters);

      // 严格排除任何可能的大纲数据标识
      const hasOutlineMarkers = item.isGeneratedOutline || 
                               item.outlineContent || 
                               item.rules || 
                               item.isCloudFile ||
                               item.rule_name ||
                               item.parameters ||
                               item.explanation ||
                               (item.name && !item.title); // 大纲文件通常有name而不是title

      // 检查是否有大纲相关的文件路径或标识
      const hasOutlineKeywords = item.name && (
        item.name.includes('大纲') || 
        item.name.includes('outline') ||
        item.name.includes('规则') ||
        item.name.includes('rule')
      );

      const isValidNovel = hasValidNovelStructure && !hasOutlineMarkers && !hasOutlineKeywords;

      if (!isValidNovel && item) {
        console.log('过滤掉非小说数据:', {
          id: item.id,
          title: item.title || item.name,
          hasChapters: Array.isArray(item.chapters),
          isGeneratedOutline: !!item.isGeneratedOutline,
          hasOutlineContent: !!item.outlineContent,
          hasRules: !!item.rules,
          hasRuleName: !!item.rule_name,
          hasName: !!item.name,
          itemType: typeof item
        });
      }

      return isValidNovel;
    });
  };

  // 只在组件挂载时加载一次数据
  useEffect(() => {
    let isMounted = true;
    
    const loadNovelsOnce = () => {
      try {
        const storedNovels = localStorage.getItem('novels');
        const storedCurrentNovelId = localStorage.getItem('currentNovelId');
        
        if (storedNovels && isMounted) {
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
          
          if (isMounted) {
            setNovels(migratedNovels);
            console.info('已加载小说数据:', migratedNovels.length, '本小说');
          }
        }
        
        // 加载当前选中的小说ID
        if (storedCurrentNovelId && isMounted) {
          setCurrentNovelId(storedCurrentNovelId);
        }
      } catch (error) {
        console.error('加载小说数据失败:', error);
        if (isMounted) {
          setNovels([]);
        }
      }
    };

    loadNovelsOnce();

    return () => {
      isMounted = false;
    };
  }, []); // 空依赖数组，只在组件挂载时执行一次

  const currentNovel = novels.find(novel => novel.id === currentNovelId) || null;

  // 手动保存数据的函数 - 只在明确需要时调用
  const saveNovelsToStorage = (novelsToSave: Novel[]) => {
    try {
      const validNovels = filterValidNovels(novelsToSave);
      localStorage.setItem('novels', JSON.stringify(validNovels));
      console.log('手动保存小说数据到 localStorage:', validNovels.length, '本');
      
      // 创建备份
      createMultiLayerBackup(validNovels);
      return true;
    } catch (error) {
      console.error('保存到 localStorage 失败:', error);
      return false;
    }
  };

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

  const selectNovel = (id: string) => {
    setCurrentNovelId(id);
    try {
      localStorage.setItem('currentNovelId', id);
    } catch (error) {
      console.error('Error saving currentNovelId to localStorage:', error);
    }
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
        saveNovelsToStorage(validRecoveredNovels);
        return true;
      }
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
      return false;
    }
  };

  // 安全的合并逻辑 - 手动调用，不自动触发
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
      
      // 手动保存合并后的数据
      saveNovelsToStorage(finalValidNovels);
      
      return finalValidNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      return novels;
    }
  };

  // 更新小说数据的函数 - 手动调用
  const updateNovels = (newNovels: Novel[]) => {
    const validNovels = filterValidNovels(newNovels);
    setNovels(validNovels);
    saveNovelsToStorage(validNovels);
  };

  return {
    novels,
    setNovels: updateNovels, // 使用包装的更新函数
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage,
    mergeNovels,
    handleFileSystemStorage,
    restoreFromBackup,
    saveNovelsToStorage // 暴露手动保存函数
  };
}
