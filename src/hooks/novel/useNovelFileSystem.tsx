
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { NovelFileService } from '@/services/NovelFileService';

export function useNovelFileSystem(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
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

  return {
    isFileSystemEnabled,
    isFileSystemSupported,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels
  };
}
