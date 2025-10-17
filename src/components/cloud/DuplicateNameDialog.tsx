import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface DuplicateNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileName: string;
  onOverwrite: () => void;
  onCreateCopy: () => void;
  onCancel: () => void;
}

export const DuplicateNameDialog: React.FC<DuplicateNameDialogProps> = ({
  open,
  onOpenChange,
  fileName,
  onOverwrite,
  onCreateCopy,
  onCancel
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-warning/10 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-warning" />
            </div>
            <DialogTitle>检测到同名文件</DialogTitle>
          </div>
          <DialogDescription>
            在当前位置已存在名为 <strong>"{fileName}"</strong> 的文件，请选择处理方式：
          </DialogDescription>
        </DialogHeader>
        
        <DialogFooter className="flex flex-col gap-2 sm:flex-col sm:space-x-0">
          <Button
            variant="destructive"
            onClick={() => {
              onOverwrite();
              onOpenChange(false);
            }}
            className="w-full"
          >
            确认覆盖
          </Button>
          <Button
            variant="default"
            onClick={() => {
              onCreateCopy();
              onOpenChange(false);
            }}
            className="w-full"
          >
            生成副本
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              onCancel();
              onOpenChange(false);
            }}
            className="w-full"
          >
            取消
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
