import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { NovelFileService } from '@/services/NovelFileService';

// ID迁移函数
function migrateToUuidFormat(novels: Novel[]): Novel[] {
  return novels.map(novel => {
    // 检查是否已经是UUID格式（36个字符，包含4个连字符）
    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(novel.id);
    
    if (!isValidUuid) {
      console.info(`迁移小说ID: ${novel.id} -> 新UUID`);
      return {
        ...novel,
        id: crypto.randomUUID(), // 生成新的UUID
        chapters: novel.chapters.map(chapter => {
          const isChapterUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chapter.id);
          if (!isChapterUuid) {
            return {
              ...chapter,
              id: crypto.randomUUID() // 生成新的UUID
            };
          }
          return chapter;
        })
      };
    }
    
    // 检查章节ID
    return {
      ...novel,
      chapters: novel.chapters.map(chapter => {
        const isChapterUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chapter.id);
        if (!isChapterUuid) {
          console.info(`迁移章节ID: ${chapter.id} -> 新UUID`);
          return {
            ...chapter,
            id: crypto.randomUUID()
          };
        }
        return chapter;
      })
    };
  });
}

export function useNovelStorage() {
  // 增强的数据备份功能 - 多层备份策略
  const createMultiLayerBackup = (novels: Novel[]) => {
    try {
      const timestamp = new Date().toISOString();
      const novelsData = JSON.stringify(novels);
      
      // 主存储
      localStorage.setItem('novels', novelsData);
      
      // 第一层备份：常规备份
      localStorage.setItem('novels_backup', novelsData);
      localStorage.setItem('novels_backup_timestamp', timestamp);
      
      // 第二层备份：安全备份（防止意外覆盖）
      localStorage.setItem('novels_safe_backup', novelsData);
      localStorage.setItem('novels_safe_backup_timestamp', timestamp);
      
      // 第三层备份：紧急备份
      localStorage.setItem('novels_emergency_backup', novelsData);
      localStorage.setItem('novels_emergency_backup_timestamp', timestamp);
      
      console.info('小说数据已创建多层备份, 数量:', novels.length, '时间:', timestamp);
      return true;
    } catch (error) {
      console.error('创建多层备份失败:', error);
      toast.error('数据备份失败，请检查存储空间');
      return false;
    }
  };

  // 智能数据恢复功能
  const smartDataRecovery = (): Novel[] => {
    const recoveryOptions = [
      { key: 'novels', name: '主存储' },
      { key: 'novels_backup', name: '常规备份' },
      { key: 'novels_safe_backup', name: '安全备份' },
      { key: 'novels_emergency_backup', name: '紧急备份' },
      { key: 'novels_final_backup', name: '最终备份' },
      { key: 'novels_premerge_backup', name: '合并前备份' }
    ];

    for (const option of recoveryOptions) {
      try {
        const data = localStorage.getItem(option.key);
        if (data) {
          const novels = JSON.parse(data);
          if (Array.isArray(novels) && novels.length > 0) {
            // 验证数据完整性
            const validNovels = novels.filter(novel => 
              novel && novel.id && novel.title && Array.isArray(novel.chapters)
            );
            
            if (validNovels.length > 0) {
              const timestamp = localStorage.getItem(`${option.key}_timestamp`);
              console.info(`从${option.name}成功恢复小说:`, validNovels.length, '本');
              if (timestamp) {
                console.info('备份时间:', timestamp);
                toast.success(`从${option.name}恢复 ${validNovels.length} 本小说 (${new Date(timestamp).toLocaleString()})`);
              } else {
                toast.success(`从${option.name}恢复 ${validNovels.length} 本小说`);
              }
              return validNovels;
            }
          }
        }
      } catch (error) {
        console.error(`从${option.name}恢复失败:`, error);
        continue;
      }
    }

    console.info('没有找到任何可用的小说数据');
    return [];
  };

  // 使用智能恢复初始化数据
  const [novels, setNovels] = useState<Novel[]>([]);
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(null);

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
          toast.success('数据格式已更新，现在可以正常同步到云端了');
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
      createMultiLayerBackup(novels);
    }
  }, [novels]);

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

  // 安全的清除功能，创建最终备份
  const clearLocalStorage = (): boolean => {
    try {
      // 创建备份
      const novelsData = localStorage.getItem('novels');
      if (novelsData) {
        const timestamp = new Date().toISOString();
        localStorage.setItem('novels_final_backup', novelsData);
        localStorage.setItem('novels_final_backup_timestamp', timestamp);
        console.info('已创建最终备份');
      }
      
      // 清除数据
      localStorage.removeItem('novels');
      setNovels([]);
      setCurrentNovelId(null);
      console.info('本地数据已清除');
      return true;
    } catch (error) {
      console.error('清除本地数据失败:', error);
      return false;
    }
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
      toast.error('没有找到可用的备份数据');
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
      toast.error('数据恢复失败');
      return false;
    }
  };

  // 安全的合并逻辑
  const mergeNovels = (cloudNovels: Novel[]): Novel[] => {
    try {
      // 确保云端数据也是UUID格式
      const migratedCloudNovels = migrateToUuidFormat(cloudNovels);
      
      console.info('开始合并小说数据');
      console.info('本地小说数量:', novels.length);
      console.info('云端小说数量:', migratedCloudNovels.length);
      
      const mergedNovels = [...migratedCloudNovels];
      
      // 合并本地独有的小说
      novels.forEach(localNovel => {
        const cloudNovel = migratedCloudNovels.find(cn => cn.title === localNovel.title);
        if (!cloudNovel) {
          mergedNovels.push(localNovel);
        }
      });
      
      setNovels(mergedNovels);
      localStorage.setItem('novels', JSON.stringify(mergedNovels));
      
      console.info('合并完成，最终小说数量:', mergedNovels.length);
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
