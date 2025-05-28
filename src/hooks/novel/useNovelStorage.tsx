
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { NovelFileService } from '@/services/NovelFileService';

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
  const [novels, setNovels] = useState<Novel[]>(() => smartDataRecovery());
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('currentNovelId');
    } catch (error) {
      console.error('Error loading currentNovelId from localStorage:', error);
      return null;
    }
  });

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 增强的数据保存 - 每次都创建多层备份
  useEffect(() => {
    if (novels.length > 0) {
      createMultiLayerBackup(novels);
    }
  }, [novels]);

  // 处理文件系统存储
  const handleFileSystemStorage = async (isFileSystemEnabled: boolean) => {
    if (isFileSystemEnabled && novels.length > 0) {
      try {
        for (const novel of novels) {
          await NovelFileService.saveNovel(novel);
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
  };

  // 安全的清除功能，创建最终备份
  const clearLocalStorage = () => {
    try {
      // 在清除前创建最终备份
      if (novels.length > 0) {
        const finalBackup = JSON.stringify(novels);
        const timestamp = new Date().toISOString();
        localStorage.setItem('novels_final_backup', finalBackup);
        localStorage.setItem('novels_final_backup_timestamp', timestamp);
        console.info('创建最终备份，包含', novels.length, '本小说，时间:', timestamp);
      }

      // 清除主数据但保留所有备份
      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      setNovels([]);
      setCurrentNovelId(null);
      console.info('本地主数据已清除，备份已保留');
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      toast.error('清除本地数据失败');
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
  const mergeNovels = (cloudNovels: Novel[]) => {
    try {
      if (!cloudNovels || cloudNovels.length === 0) {
        console.info('云端没有小说数据，保留本地数据');
        return novels;
      }
      
      // 在合并前备份当前数据
      if (novels.length > 0) {
        const premergeBackup = JSON.stringify(novels);
        const timestamp = new Date().toISOString();
        localStorage.setItem('novels_premerge_backup', premergeBackup);
        localStorage.setItem('novels_premerge_backup_timestamp', timestamp);
        console.info('合并前创建备份，包含', novels.length, '本小说，时间:', timestamp);
      }
      
      // 使用Map来快速查找已有小说
      const novelMap = new Map(novels.map(novel => [novel.id, novel]));
      
      // 添加或更新来自云端的小说
      cloudNovels.forEach(cloudNovel => {
        const localNovel = novelMap.get(cloudNovel.id);
        
        if (!localNovel) {
          console.info(`添加云端小说: ${cloudNovel.title} (ID: ${cloudNovel.id})`);
          novelMap.set(cloudNovel.id, cloudNovel);
        } else {
          const cloudUpdateTime = new Date(cloudNovel.updatedAt).getTime();
          const localUpdateTime = new Date(localNovel.updatedAt).getTime();
          
          if (cloudUpdateTime > localUpdateTime) {
            console.info(`更新小说: ${cloudNovel.title} (ID: ${cloudNovel.id})，云端版本更新`);
            novelMap.set(cloudNovel.id, cloudNovel);
          } else {
            console.info(`保留小说: ${localNovel.title} (ID: ${localNovel.id})，本地版本更新或相同`);
          }
        }
      });
      
      // 转换回数组并按更新时间排序
      const mergedNovels = Array.from(novelMap.values()).sort((a, b) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      
      console.info('数据合并完成，最终小说数量:', mergedNovels.length);
      setNovels(mergedNovels);
      
      // 合并后立即创建备份
      createMultiLayerBackup(mergedNovels);
      
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      toast.error('合并云端和本地数据失败，已保留本地数据');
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
