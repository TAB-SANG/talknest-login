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
    if (!Array.isArray(data)) {
      console.warn('传入的数据不是数组:', typeof data, data);
      return [];
    }

    return data.filter(item => {
      // 基础结构检查
      if (!item || typeof item !== 'object') {
        console.log('过滤掉非对象数据:', item);
        return false;
      }

      // 检查是否是有效的小说对象
      const hasValidNovelStructure = item.id && 
                                   item.title && 
                                   Array.isArray(item.chapters) &&
                                   item.createdAt &&
                                   item.updatedAt;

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
      const hasOutlineKeywords = (item.name || item.title) && (
        (item.name && (
          item.name.includes('大纲') || 
          item.name.includes('outline') ||
          item.name.includes('规则') ||
          item.name.includes('rule')
        )) ||
        (item.title && (
          item.title.includes('大纲') || 
          item.title.includes('outline') ||
          item.title.includes('规则') ||
          item.title.includes('rule')
        ))
      );

      // 检查ID格式是否有效
      const hasValidId = item.id && (typeof item.id === 'string' && item.id.trim().length > 0);

      const isValidNovel = hasValidNovelStructure && 
                          !hasOutlineMarkers && 
                          !hasOutlineKeywords && 
                          hasValidId;

      if (!isValidNovel && item) {
        console.log('过滤掉无效数据:', {
          id: item.id,
          title: item.title || item.name,
          hasChapters: Array.isArray(item.chapters),
          hasValidStructure: hasValidNovelStructure,
          hasOutlineMarkers: hasOutlineMarkers,
          hasOutlineKeywords: hasOutlineKeywords,
          hasValidId: hasValidId,
          itemType: typeof item
        });
      }

      return isValidNovel;
    });
  };

  // 验证小说数据完整性
  const validateNovelData = (novel: Novel): boolean => {
    if (!novel || typeof novel !== 'object') return false;
    if (!novel.id || !novel.title) return false;
    if (!Array.isArray(novel.chapters)) return false;
    if (!novel.createdAt || !novel.updatedAt) return false;
    
    // 检查日期格式
    try {
      new Date(novel.createdAt);
      new Date(novel.updatedAt);
    } catch {
      console.warn('小说日期格式无效:', novel.id, novel.title);
      return false;
    }
    
    return true;
  };

  // 修复小说数据格式
  const fixNovelData = (novel: any): Novel | null => {
    if (!novel) return null;
    
    try {
      return {
        id: novel.id || '',
        title: novel.title || '未命名小说',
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
    } catch (error) {
      console.error('修复小说数据失败:', error, novel);
      return null;
    }
  };

  // 只在组件挂载时加载一次数据
  useEffect(() => {
    let isMounted = true;
    
    const loadNovelsOnce = () => {
      try {
        console.log('=== 开始加载小说数据 ===');
        const storedNovels = localStorage.getItem('novels');
        const storedCurrentNovelId = localStorage.getItem('currentNovelId');
        
        if (storedNovels && isMounted) {
          let parsedData: any[];
          
          try {
            parsedData = JSON.parse(storedNovels);
          } catch (parseError) {
            console.error('解析小说数据失败:', parseError);
            localStorage.removeItem('novels');
            setNovels([]);
            return;
          }
          
          if (!Array.isArray(parsedData)) {
            console.warn('存储的数据不是数组格式，重置数据');
            localStorage.setItem('novels', JSON.stringify([]));
            setNovels([]);
            return;
          }
          
          console.log('原始数据数量:', parsedData.length);
          
          // 首先过滤出真正的小说数据
          const validNovels = filterValidNovels(parsedData);
          console.log('过滤后有效小说数量:', validNovels.length);
          
          // 修复和验证数据
          const fixedNovels: Novel[] = [];
          validNovels.forEach(novel => {
            const fixedNovel = fixNovelData(novel);
            if (fixedNovel && validateNovelData(fixedNovel)) {
              fixedNovels.push(fixedNovel);
            }
          });
          
          console.log('修复后有效小说数量:', fixedNovels.length);
          
          // 进行ID格式迁移
          const migratedNovels = migrateToUuidFormat(fixedNovels);
          console.log('迁移后小说数量:', migratedNovels.length);
          
          // 如果数据有变化，保存回localStorage
          if (migratedNovels.length !== parsedData.length || JSON.stringify(migratedNovels) !== JSON.stringify(validNovels)) {
            console.info('数据已修复或迁移，保存到localStorage');
            localStorage.setItem('novels', JSON.stringify(migratedNovels));
          }
          
          if (isMounted) {
            setNovels(migratedNovels);
            console.info('成功加载小说数据:', migratedNovels.length, '本小说');
            
            // 验证当前选中的小说ID是否有效
            if (storedCurrentNovelId) {
              const currentNovelExists = migratedNovels.some(novel => novel.id === storedCurrentNovelId);
              if (currentNovelExists) {
                setCurrentNovelId(storedCurrentNovelId);
                console.log('恢复当前选中小说:', storedCurrentNovelId);
              } else {
                console.log('缓存的小说ID无效，清除');
                localStorage.removeItem('currentNovelId');
                setCurrentNovelId(null);
              }
            }
          }
        } else if (isMounted) {
          console.log('没有存储的小说数据');
          setNovels([]);
        }
        
        console.log('=== 小说数据加载完成 ===');
      } catch (error) {
        console.error('加载小说数据失败:', error);
        if (isMounted) {
          setNovels([]);
          // 尝试恢复备份数据
          try {
            const recoveredNovels = smartDataRecovery();
            if (recoveredNovels.length > 0) {
              console.log('从备份恢复数据:', recoveredNovels.length, '本小说');
              setNovels(recoveredNovels);
            }
          } catch (recoveryError) {
            console.error('数据恢复也失败:', recoveryError);
          }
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
    console.log('选择小说:', id);
    const novelExists = novels.some(novel => novel.id === id);
    if (!novelExists) {
      console.error('尝试选择不存在的小说:', id);
      console.error('可用小说:', novels.map(n => ({ id: n.id, title: n.title })));
      return;
    }
    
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
    console.log('更新小说数据，有效数量:', validNovels.length);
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
