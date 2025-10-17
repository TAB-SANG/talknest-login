import { useState } from 'react';
import { toast } from 'sonner';
import { CloudFile } from '@/services/UnifiedCloudService';
import { checkLocalDuplicateFile, generateLocalCopyName } from '@/utils/localStorageCheck';

export const useCloudFileLoad = () => {
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [duplicateFileName, setDuplicateFileName] = useState('');
  const [pendingLoadFile, setPendingLoadFile] = useState<CloudFile | null>(null);
  const [onLoadCallback, setOnLoadCallback] = useState<((file: CloudFile, copyName?: string) => void) | null>(null);

  const checkAndLoad = (
    file: CloudFile,
    onLoad: (file: CloudFile, copyName?: string) => void
  ) => {
    // 检查本地是否存在同名文件
    const isDuplicate = checkLocalDuplicateFile(file.name, file.type, file.subtype);

    if (isDuplicate) {
      // 显示重复文件对话框
      setDuplicateFileName(file.name);
      setPendingLoadFile(file);
      // 修复：正确存储回调函数
      setOnLoadCallback(() => (cloudFile: CloudFile, copyName?: string) => onLoad(cloudFile, copyName));
      setShowDuplicateDialog(true);
    } else {
      // 直接加载
      onLoad(file);
    }
  };

  const handleOverwrite = () => {
    if (pendingLoadFile && onLoadCallback) {
      // 覆盖模式：直接使用原文件名
      onLoadCallback(pendingLoadFile);
      resetDialog();
    }
  };

  const handleCreateCopy = () => {
    if (pendingLoadFile && onLoadCallback) {
      // 生成副本名称
      const copyName = generateLocalCopyName(
        pendingLoadFile.name,
        pendingLoadFile.type,
        pendingLoadFile.subtype
      );
      // 传递副本名称给回调
      onLoadCallback(pendingLoadFile, copyName);
      resetDialog();
    }
  };

  const handleCancel = () => {
    resetDialog();
    toast.info('已取消加载');
  };

  const resetDialog = () => {
    setShowDuplicateDialog(false);
    setDuplicateFileName('');
    setPendingLoadFile(null);
    setOnLoadCallback(null);
  };

  return {
    showDuplicateDialog,
    setShowDuplicateDialog,
    duplicateFileName,
    checkAndLoad,
    handleOverwrite,
    handleCreateCopy,
    handleCancel
  };
};
