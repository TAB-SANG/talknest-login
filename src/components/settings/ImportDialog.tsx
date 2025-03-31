
import React from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Novel } from '@/contexts/AiContext';

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  novels: Novel[];
  selectedNovelId: string | null;
  onNovelSelect: (id: string) => void;
  selectedItems: {id: string, type: string}[];
  onItemSelection: (id: string, type: string) => void;
  onImport: () => void;
}

const ImportDialog = ({
  open,
  onOpenChange,
  novels,
  selectedNovelId,
  onNovelSelect,
  selectedItems,
  onItemSelection,
  onImport
}: ImportDialogProps) => {
  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  const selectedNovel = novels.find(n => n.id === selectedNovelId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>导入小说内容</DialogTitle>
          <DialogDescription>
            选择一个小说，然后勾选要导入的章节和摘要
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="novel" className="text-right">
              选择小说
            </label>
            <select
              id="novel"
              className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={selectedNovelId || ''}
              onChange={(e) => onNovelSelect(e.target.value)}
            >
              <option value="">-- 请选择小说 --</option>
              {novels.map(novel => (
                <option key={novel.id} value={novel.id}>{novel.title}</option>
              ))}
            </select>
          </div>
          
          {selectedNovelId && (
            <div className="space-y-4">
              <div className="font-medium">选择章节和摘要</div>
              <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
                <div className="flex items-center space-x-2 py-2 border-b">
                  <Checkbox 
                    id="summary" 
                    checked={isItemSelected("summary", "summary")}
                    onCheckedChange={() => onItemSelection("summary", "summary")}
                  />
                  <label 
                    htmlFor="summary" 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                  >
                    摘要
                  </label>
                </div>
                
                {selectedNovel?.chapters.map((chapter, index) => (
                  <div key={chapter.id} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
                    <Checkbox 
                      id={chapter.id} 
                      checked={isItemSelected(chapter.id, "chapter")}
                      onCheckedChange={() => onItemSelection(chapter.id, "chapter")}
                    />
                    <label 
                      htmlFor={chapter.id} 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                    >
                      第{index + 1}章: {chapter.title || `无标题章节 ${index + 1}`}
                    </label>
                  </div>
                ))}
              </div>
              <div className="text-sm text-muted-foreground">
                已选择 {selectedItems.length} 个内容项
              </div>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button 
            onClick={onImport}
            disabled={!selectedNovelId || selectedItems.length === 0}
          >
            导入选中内容
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
