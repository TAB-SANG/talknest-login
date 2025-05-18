
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { NovelFileService } from '@/services/NovelFileService';

export function useNovelState() {
  // 使用函数初始化以避免重复从localStorage读取
  const [novels, setNovels] = useState<Novel[]>(() => {
    try {
      const saved = localStorage.getItem('novels');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error loading novels from localStorage:', error);
      // 出错时返回空数组
      return [];
    }
  });
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('currentNovelId');
    } catch (error) {
      console.error('Error loading currentNovelId from localStorage:', error);
      return null;
    }
  });

  const [isFileSystemEnabled, setIsFileSystemEnabled] = useState<boolean>(false);
  const [isFileSystemSupported, setIsFileSystemSupported] = useState<boolean>(false);

  // 检查文件系统API是否可用
  useEffect(() => {
    setIsFileSystemSupported(NovelFileService.isSupported());
  }, []);

  // 检查文件系统权限
  useEffect(() => {
    async function checkFileSystemAccess() {
      if (isFileSystemSupported) {
        const hasPermission = await NovelFileService.checkPermission();
        setIsFileSystemEnabled(hasPermission);
      }
    }
    
    checkFileSystemAccess();
  }, [isFileSystemSupported]);

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 存储小说到localStorage和文件系统(如果启用)
  useEffect(() => {
    try {
      console.info('保存小说数据:', novels);
      localStorage.setItem('novels', JSON.stringify(novels));
      
      // 如果文件系统启用，异步保存到文件
      if (isFileSystemEnabled && novels.length > 0) {
        (async () => {
          for (const novel of novels) {
            await NovelFileService.saveNovel(novel);
          }
        })();
      }
    } catch (error) {
      console.error('Error saving novels to localStorage:', error);
      toast.error('小说数据保存失败');
    }
  }, [novels, isFileSystemEnabled]);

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

  // 清除本地存储的小说数据
  const clearLocalStorage = () => {
    try {
      localStorage.removeItem('novels');
      localStorage.removeItem('currentNovelId');
      setNovels([]);
      setCurrentNovelId(null);
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      toast.error('清除本地数据失败');
      return false;
    }
  };

  // 从文件系统加载小说
  const loadFromFileSystem = async (): Promise<boolean> => {
    if (!isFileSystemSupported) {
      toast.error('您的浏览器不支持文件系统访问，无法加载文件');
      return false;
    }

    try {
      const loadedNovels = await NovelFileService.loadAllNovels();
      if (loadedNovels.length > 0) {
        setNovels(loadedNovels);
        toast.success(`从文件系统加载了 ${loadedNovels.length} 本小说`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('从文件系统加载失败:', error);
      toast.error('从文件系统加载失败');
      return false;
    }
  };

  // 激活文件系统
  const enableFileSystem = async (): Promise<boolean> => {
    if (!isFileSystemSupported) {
      toast.error('您的浏览器不支持文件系统访问');
      return false;
    }

    const hasPermission = await NovelFileService.selectDirectory();
    if (hasPermission) {
      setIsFileSystemEnabled(true);
      toast.success('已获取文件访问权限');
      
      // 首次启用文件系统时，自动保存现有小说
      if (novels.length > 0) {
        for (const novel of novels) {
          await NovelFileService.saveNovel(novel);
        }
        toast.success(`已将 ${novels.length} 本小说保存到文件系统`);
      }
    } else {
      toast.error('未能获取文件访问权限');
    }
    return hasPermission;
  };

  // 导出所有小说
  const exportAllNovels = async (): Promise<boolean> => {
    if (!isFileSystemSupported) {
      toast.error('您的浏览器不支持文件系统访问，无法导出文件');
      return false;
    }
    
    return await NovelFileService.exportAllNovels(novels);
  };

  // 导入小说
  const importNovels = async (): Promise<boolean> => {
    if (!isFileSystemSupported) {
      toast.error('您的浏览器不支持文件系统访问，无法导入文件');
      return false;
    }
    
    const importedNovels = await NovelFileService.importNovels();
    if (importedNovels) {
      // 合并现有小说和导入的小说，以id为键
      const novelMap = new Map<string, Novel>();
      
      // 先添加本地小说
      novels.forEach(novel => novelMap.set(novel.id, novel));
      
      // 添加导入的小说，如果id相同则根据更新时间选择较新的版本
      importedNovels.forEach(importedNovel => {
        const existingNovel = novelMap.get(importedNovel.id);
        if (!existingNovel || importedNovel.updatedAt > existingNovel.updatedAt) {
          novelMap.set(importedNovel.id, importedNovel);
        }
      });
      
      // 转换回数组并按更新时间排序
      const mergedNovels = Array.from(novelMap.values()).sort((a, b) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      
      setNovels(mergedNovels);
      return true;
    }
    return false;
  };

  // 合并小说数据，优化合并逻辑，更精确地处理冲突
  const mergeNovels = (cloudNovels: Novel[]) => {
    try {
      if (!cloudNovels || cloudNovels.length === 0) {
        console.info('云端没有小说数据，保留本地数据');
        return novels;
      }
      
      // 使用Map来快速查找已有小说
      const novelMap = new Map(novels.map(novel => [novel.id, novel]));
      
      // 添加或更新来自云端的小说
      cloudNovels.forEach(cloudNovel => {
        // 判断本地是否已有此小说
        const localNovel = novelMap.get(cloudNovel.id);
        
        if (!localNovel) {
          // 本地没有此小说，直接添加
          console.info(`添加云端小说: ${cloudNovel.title} (ID: ${cloudNovel.id})`);
          novelMap.set(cloudNovel.id, cloudNovel);
        } else {
          // 本地已有此小说，比较更新时间
          const cloudUpdateTime = new Date(cloudNovel.updatedAt).getTime();
          const localUpdateTime = new Date(localNovel.updatedAt).getTime();
          
          if (cloudUpdateTime > localUpdateTime) {
            // 云端版本更新，使用云端版本
            console.info(`更新小说: ${cloudNovel.title} (ID: ${cloudNovel.id})，云端版本更新`);
            novelMap.set(cloudNovel.id, cloudNovel);
          } else {
            // 本地版本更新或相同，保留本地版本
            console.info(`保留小说: ${localNovel.title} (ID: ${localNovel.id})，本地版本更新或相同`);
          }
        }
      });
      
      // 转换回数组并按更新时间排序
      const mergedNovels = Array.from(novelMap.values()).sort((a, b) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      
      setNovels(mergedNovels);
      return mergedNovels;
    } catch (error) {
      console.error('合并小说数据失败:', error);
      toast.error('合并云端和本地数据失败');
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
    isFileSystemEnabled,
    isFileSystemSupported,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels
  };
}
