
import { useEffect } from 'react';
import { useNovelStorage } from './novel/useNovelStorage';
import { useNovelFileSystem } from './novel/useNovelFileSystem';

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

  // 只在文件系统启用状态变化时保存
  useEffect(() => {
    if (isFileSystemEnabled) {
      handleFileSystemStorage(isFileSystemEnabled);
    }
  }, [isFileSystemEnabled]);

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
    importNovels,
    saveNovelsToStorage
  };
}
