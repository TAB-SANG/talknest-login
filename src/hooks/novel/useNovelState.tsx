
import { useEffect } from 'react';
import { useNovelStorage } from './useNovelStorage';
import { useNovelFileSystem } from './useNovelFileSystem';

export function useNovelState() {
  const {
    novels,
    setNovels,
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage,
    mergeNovels,
    handleFileSystemStorage,
    restoreFromBackup
  } = useNovelStorage();

  const {
    isFileSystemEnabled,
    isFileSystemSupported,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels
  } = useNovelFileSystem(novels, setNovels);

  // 当文件系统启用状态或小说变更时，尝试保存到文件系统
  useEffect(() => {
    handleFileSystemStorage(isFileSystemEnabled);
  }, [isFileSystemEnabled, novels, handleFileSystemStorage]);

  return {
    novels,
    setNovels,
    currentNovel,
    currentNovelId,
    selectNovel,
    clearLocalStorage,
    mergeNovels,
    restoreFromBackup,
    isFileSystemEnabled,
    isFileSystemSupported,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels
  };
}
