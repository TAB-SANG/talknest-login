
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Novel } from '@/types/novel';
import { Book, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface NovelSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  novels: Novel[];
  onSelectNovel: (novelId: string) => void;
}

const NovelSelectionDialog: React.FC<NovelSelectionDialogProps> = ({
  isOpen,
  onClose,
  novels,
  onSelectNovel
}) => {
  const [selectedNovelId, setSelectedNovelId] = useState<string>('');
  const navigate = useNavigate();

  const handleConfirm = () => {
    if (selectedNovelId) {
      onSelectNovel(selectedNovelId);
      onClose();
    }
  };

  const handleCreateNovel = () => {
    onClose();
    navigate('/novel-editor');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Book className="h-5 w-5 text-primary" />
            选择小说
          </DialogTitle>
          <DialogDescription>
            请选择一本小说来开始新的对话
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {novels.length === 0 ? (
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                您还没有创建任何小说
              </p>
              <Button 
                onClick={handleCreateNovel}
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                前往小说库创建小说
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">选择小说：</label>
                <Select value={selectedNovelId} onValueChange={setSelectedNovelId}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择一本小说" />
                  </SelectTrigger>
                  <SelectContent>
                    {novels.map((novel) => (
                      <SelectItem key={novel.id} value={novel.id}>
                        {novel.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={onClose} className="flex-1">
                  取消
                </Button>
                <Button 
                  onClick={handleConfirm} 
                  disabled={!selectedNovelId}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                >
                  开始对话
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NovelSelectionDialog;
