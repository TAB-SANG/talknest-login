
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAi } from '@/contexts/AiContext';

interface CreateNovelDialogProps {
  onCreated?: () => void;
}

export function CreateNovelDialog({ onCreated }: CreateNovelDialogProps) {
  const { createNovel } = useAi();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateNovel = async () => {
    if (!title.trim()) {
      toast.error('请输入小说标题');
      return;
    }

    try {
      await createNovel(title, description);
      toast.success('小说创建成功');
      setTitle('');
      setDescription('');
      setOpen(false);
      onCreated?.();
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700">
          <PlusCircle className="mr-2 h-4 w-4" />
          新建小说
        </Button>
      </DialogTrigger>
      <DialogContent>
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
          <div className="space-y-2">
            <label className="text-sm font-medium">小说简介 (选填)</label>
            <Textarea
              placeholder="请输入简介"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            取消
          </Button>
          <Button onClick={handleCreateNovel} className="bg-purple-600 hover:bg-purple-700">
            创建
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
