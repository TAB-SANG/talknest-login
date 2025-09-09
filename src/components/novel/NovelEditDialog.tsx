import React, { useState } from 'react';
import { Novel } from '@/types/novel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useNovel } from '@/contexts/NovelContext';
import { toast } from 'sonner';

interface NovelEditDialogProps {
  novel: Novel;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (novel: Novel) => void;
}

const NovelEditDialog = ({
  novel,
  isOpen,
  onOpenChange,
  onUpdate
}: NovelEditDialogProps) => {
  const [title, setTitle] = useState(novel.title);
  const [description, setDescription] = useState(novel.description);
  const [isLoading, setIsLoading] = useState(false);
  const { updateNovelTitle } = useNovel();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast.error('小说标题不能为空');
      return;
    }

    setIsLoading(true);
    try {
      // 更新标题
      await updateNovelTitle(novel.id, title.trim());
      
      // 更新描述（如果有更新描述的功能的话，现在先存储到localStorage）
      const novels = JSON.parse(localStorage.getItem('novels') || '[]');
      const updatedNovels = novels.map((n: Novel) => 
        n.id === novel.id ? { ...n, title: title.trim(), description: description.trim(), updatedAt: new Date() } : n
      );
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      const updatedNovel = { ...novel, title: title.trim(), description: description.trim(), updatedAt: new Date() };
      onUpdate(updatedNovel);
      
      toast.success('小说信息更新成功');
      onOpenChange(false);
    } catch (error) {
      console.error('更新小说信息失败:', error);
      toast.error('更新失败');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>编辑小说</DialogTitle>
          <DialogDescription>
            修改小说的标题和简介信息
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">小说标题</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入小说标题"
              disabled={isLoading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">小说简介</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="请输入小说简介"
              rows={4}
              disabled={isLoading}
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              取消
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NovelEditDialog;