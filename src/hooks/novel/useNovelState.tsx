
import { useState, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { useNovelStorage } from './useNovelStorage';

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
    isFileSystemEnabled,
    isFileSystemSupported,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels
  } = useNovelStorage();

  return {
    // 状态
    novels,
    currentNovel,
    currentNovelId,
    
    // 状态更新
    setNovels,
    selectNovel,
    
    // 数据操作
    clearLocalStorage,
    mergeNovels,
    restoreFromBackup,
    
    // 文件系统
    isFileSystemEnabled,
    isFileSystemSupported,
    handleFileSystemStorage,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels,
  };
}
