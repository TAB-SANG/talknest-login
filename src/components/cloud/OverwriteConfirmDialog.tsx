
import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface OverwriteConfirmDialogProps {
  isOpen: boolean;
  fileName: string;
  fileType: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const OverwriteConfirmDialog: React.FC<OverwriteConfirmDialogProps> = ({
  isOpen,
  fileName,
  fileType,
  onConfirm,
  onCancel
}) => {
  const getFileTypeLabel = (type: string) => {
    switch (type) {
      case 'novel':
        return '小说';
      case 'outline':
        return '大纲';
      case 'rules':
        return '规则';
      case 'tags':
        return '标签';
      default:
        return '文件';
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>文件名冲突</AlertDialogTitle>
          <AlertDialogDescription>
            已存在名为 "{fileName}" 的{getFileTypeLabel(fileType)}文件。
            是否要覆盖现有文件？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>
            取消
          </AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            覆盖
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default OverwriteConfirmDialog;
