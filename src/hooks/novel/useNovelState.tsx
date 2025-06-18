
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
    restoreFromBackup,
    saveNovelsToStorage
  } = useNovelStorage();

  const {
    isFileSystemEnabled,
    isFileSystemSupported,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels
  } = useNovelFileSystem(novels, setNovels);

  // 只在文件系统启用状态变化时保存，不在小说变更时触发
  useEffect(() => {
    if (isFileSystemEnabled) {
      handleFileSystemStorage(isFileSystemEnabled);
    }
  }, [isFileSystemEnabled]); // 只依赖文件系统启用状态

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
    importNovels,
    saveNovelsToStorage // 暴露手动保存函数
  };
}
