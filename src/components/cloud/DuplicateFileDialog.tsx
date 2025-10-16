import React, { useState } from 'react';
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
import { Button } from '@/components/ui/button';

interface DuplicateFileDialogProps {
  isOpen: boolean;
  fileName: string;
  fileType: string;
  onConfirm: () => void;
  onGenerateCopy: () => void;
  onCancel: () => void;
}

const DuplicateFileDialog: React.FC<DuplicateFileDialogProps> = ({
  isOpen,
  fileName,
  fileType,
  onConfirm,
  onGenerateCopy,
  onCancel
}) => {
  const getFileTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      novel: '小说',
      outline: '大纲',
      detailed: '细纲',
      chapter: '章纲',
      material: '素材',
      summary: '摘要',
      imitation: '仿写'
    };
    return labels[type] || '文件';
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>文件名冲突</AlertDialogTitle>
          <AlertDialogDescription>
            已存在名为 "{fileName}" 的{getFileTypeLabel(fileType)}文件。
            <br />
            请选择如何处理：
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel onClick={onCancel}>
            取消
          </AlertDialogCancel>
          <Button 
            variant="outline" 
            onClick={onGenerateCopy}
            className="sm:order-2"
          >
            生成副本
          </Button>
          <AlertDialogAction onClick={onConfirm} className="sm:order-3">
            覆盖文件
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DuplicateFileDialog;
