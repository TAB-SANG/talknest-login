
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

  // 优化过滤函数 - 更宽松和准确的小说验证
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

      // 检查是否具有小说的基本属性
      const hasNovelStructure = item.id && item.title;
      
      if (!hasNovelStructure) {
        console.log('过滤掉非小说结构:', item.name || item.id || '未知');
        return false;
      }

      // 确保chapters属性存在并且是数组
      if (!Array.isArray(item.chapters)) {
        console.log('修复小说章节数组:', item.title);
        item.chapters = [];
      }

      // 只排除非常明确的大纲数据 - 使用更精确的检测
      const isDefinitelyOutline = (
        // 同时具有这些大纲特有属性
        (item.hasOwnProperty('rules') && item.hasOwnProperty('isGeneratedOutline')) ||
        (item.hasOwnProperty('rule_name') && item.hasOwnProperty('parameters')) ||
        (item.hasOwnProperty('chapter_cycle') && item.hasOwnProperty('placement'))
      );

      if (isDefinitelyOutline) {
        console.log('过滤掉确认的大纲数据:', item.title || item.name);
        return false;
      }

      // 检查标题是否明确标识为大纲（更精确的关键词匹配）
      const title = (item.title || '').toLowerCase();
      const isOutlineByTitle = title.includes('大纲生成') || 
                              title.includes('generated outline') ||
                              title.includes('规则文件');

      if (isOutlineByTitle) {
        console.log('根据标题过滤大纲数据:', title);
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
          
          // 使用优化后的过滤函数
          const validNovels = filterValidNovels(parsedData);
          console.log('过滤后有效小说:', validNovels.length, '本');
          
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
            
            // 输出小说列表以便调试
            migratedNovels.forEach(novel => {
              console.log('加载的小说:', { id: novel.id, title: novel.title, chapters: novel.chapters?.length || 0 });
            });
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
