
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CreateNovelDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateNovel: (title: string, description: string) => Promise<void>;
}

const CreateNovelDialog = ({ isOpen, onOpenChange, onCreateNovel }: CreateNovelDialogProps) => {
  const [title, setTitle] = useState('');

  const handleCreateNovel = async () => {
    await onCreateNovel(title, ''); // 传空字符串作为描述
    setTitle('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>创建新小说</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">小说标题</label>
            <Input
              placeholder="请输入标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleCreateNovel} className="bg-purple-600 hover:bg-purple-700">
            创建
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateNovelDialog;
