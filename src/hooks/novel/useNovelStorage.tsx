
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { NovelFileService } from '@/services/NovelFileService';

export function useNovelStorage() {
  // 添加数据备份功能
  const backupNovelsToStorage = (novels: Novel[]) => {
    try {
      // 主存储
      localStorage.setItem('novels', JSON.stringify(novels));
      // 备份存储（防止数据丢失）
      localStorage.setItem('novels_backup', JSON.stringify(novels));
      // 时间戳备份
      localStorage.setItem('novels_backup_timestamp', new Date().toISOString());
      console.info('小说数据已保存并备份, 数量:', novels.length);
    } catch (error) {
      console.error('保存小说数据失败:', error);
      toast.error('小说数据保存失败');
    }
  };

  // 从存储中恢复数据，支持备份恢复
  const loadNovelsFromStorage = (): Novel[] => {
    try {
      // 首先尝试主存储
      const saved = localStorage.getItem('novels');
      if (saved) {
        const novels = JSON.parse(saved);
        if (Array.isArray(novels) && novels.length > 0) {
          console.info('从主存储成功加载小说:', novels.length, '本');
          return novels;
        }
      }

      // 如果主存储没有数据或为空，尝试备份存储
      const backup = localStorage.getItem('novels_backup');
      if (backup) {
        const backupNovels = JSON.parse(backup);
        if (Array.isArray(backupNovels) && backupNovels.length > 0) {
          const backupTime = localStorage.getItem('novels_backup_timestamp');
          console.warn('主存储数据丢失，从备份恢复小说:', backupNovels.length, '本');
          console.warn('备份时间:', backupTime);
          toast.warning(`检测到数据丢失，已从备份恢复 ${backupNovels.length} 本小说`);
          
          // 将备份数据恢复到主存储
          localStorage.setItem('novels', JSON.stringify(backupNovels));
          return backupNovels;
        }
      }

      console.info('没有找到本地小说数据');
      return [];
    } catch (error) {
      console.error('加载小说数据失败:', error);
      
      // 尝试从备份恢复
      try {
        const backup = localStorage.getItem('novels_backup');
        if (backup) {
          const backupNovels = JSON.parse(backup);
          console.warn('主存储数据损坏，从备份恢复');
          toast.warning('检测到数据损坏，已从备份恢复');
          return Array.isArray(backupNovels) ? backupNovels : [];
        }
      } catch (backupError) {
        console.error('备份数据也损坏:', backupError);
      }
      
      return [];
    }
  };

  // 使用安全的数据加载
  const [novels, setNovels] = useState<Novel[]>(() => loadNovelsFromStorage());
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('currentNovelId');
    } catch (error) {
      console.error('Error loading currentNovelId from localStorage:', error);
      return null;
    }
  });

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 安全的数据保存
  useEffect(() => {
    if (novels.length > 0) {
      backupNovelsToStorage(novels);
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

  // 修改清除功能，添加确认和备份
  const clearLocalStorage = () => {
    try {
      // 在清除前创建最终备份
      if (novels.length > 0) {
        const finalBackup = JSON.stringify(novels);
        localStorage.setItem('novels_final_backup', finalBackup);
        localStorage.setItem('novels_final_backup_timestamp', new Date().toISOString());
        console.info('创建最终备份，包含', novels.length, '本小说');
      }

      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      setNovels([]);
      setCurrentNovelId(null);
      console.info('本地数据已清除，但保留了最终备份');
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      toast.error('清除本地数据失败');
      return false;
    }
  };

  // 数据恢复功能
  const restoreFromBackup = () => {
    try {
      // 尝试从最终备份恢复
      const finalBackup = localStorage.getItem('novels_final_backup');
      if (finalBackup) {
        const backupNovels = JSON.parse(finalBackup);
        const backupTime = localStorage.getItem('novels_final_backup_timestamp');
        
        if (Array.isArray(backupNovels) && backupNovels.length > 0) {
          setNovels(backupNovels);
          localStorage.setItem('novels', finalBackup);
          toast.success(`已从最终备份恢复 ${backupNovels.length} 本小说 (备份时间: ${backupTime})`);
          return true;
        }
      }

      // 尝试从常规备份恢复
      const backup = localStorage.getItem('novels_backup');
      if (backup) {
        const backupNovels = JSON.parse(backup);
        const backupTime = localStorage.getItem('novels_backup_timestamp');
        
        if (Array.isArray(backupNovels) && backupNovels.length > 0) {
          setNovels(backupNovels);
          localStorage.setItem('novels', backup);
          toast.success(`已从备份恢复 ${backupNovels.length} 本小说 (备份时间: ${backupTime})`);
          return true;
        }
      }

      toast.error('没有找到可用的备份数据');
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
      toast.error('数据恢复失败');
      return false;
    }
  };

  // 改进合并逻辑，更安全
  const mergeNovels = (cloudNovels: Novel[]) => {
    try {
      if (!cloudNovels || cloudNovels.length === 0) {
        console.info('云端没有小说数据，保留本地数据');
        return novels;
      }
      
      // 在合并前备份当前数据
      if (novels.length > 0) {
        const premergeBackup = JSON.stringify(novels);
        localStorage.setItem('novels_premerge_backup', premergeBackup);
        localStorage.setItem('novels_premerge_backup_timestamp', new Date().toISOString());
        console.info('合并前创建备份，包含', novels.length, '本小说');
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
    restoreFromBackup // 新增恢复功能
  };
}
