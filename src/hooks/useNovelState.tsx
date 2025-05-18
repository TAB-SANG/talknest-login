
import { useEffect } from 'react';
import { Novel } from '@/types/novel';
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
    handleFileSystemStorage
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
  }, [isFileSystemEnabled, novels]);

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
