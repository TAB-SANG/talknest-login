
import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

interface SaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  novels: { id: string; name: string }[];
  selectedNovelId: string;
  onSelect: (id: string) => void;
  onSaveToNovel: () => void;
  onSaveToSettings: () => void;
}

const SaveDialog: React.FC<SaveDialogProps> = ({
  open,
  onOpenChange,
  novels,
  selectedNovelId,
  onSelect,
  onSaveToNovel,
  onSaveToSettings
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>保存大纲规则</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Select onValueChange={onSelect} value={selectedNovelId}>
              <SelectTrigger className="col-span-4">
                <SelectValue placeholder="选择要保存到的小说" />
              </SelectTrigger>
              <SelectContent>
                {novels.map((novel) => (
                  <SelectItem key={novel.id} value={novel.id}>
                    {novel.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onSaveToSettings}>
            保存到AI设置
          </Button>
          <Button onClick={onSaveToNovel} disabled={!selectedNovelId}>
            保存到小说
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SaveDialog;
