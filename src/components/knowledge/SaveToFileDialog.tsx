
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';

interface SaveToFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  saveMode: 'new' | 'existing';
  setSaveMode: (mode: 'new' | 'existing') => void;
  newFileName: string;
  setNewFileName: (name: string) => void;
  selectedFileId: string;
  setSelectedFileId: (id: string) => void;
  existingFiles: TagDimensionsFile[];
  onConfirmSave: () => void;
}

const SaveToFileDialog: React.FC<SaveToFileDialogProps> = ({
  open,
  onOpenChange,
  saveMode,
  setSaveMode,
  newFileName,
  setNewFileName,
  selectedFileId,
  setSelectedFileId,
  existingFiles,
  onConfirmSave
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>保存标签维度</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">保存模式</label>
            <div className="flex gap-4">
              <Button 
                variant={saveMode === 'new' ? "default" : "outline"}
                onClick={() => setSaveMode('new')}
                className="flex-1"
              >
                创建新文件
              </Button>
              <Button 
                variant={saveMode === 'existing' ? "default" : "outline"}
                onClick={() => setSaveMode('existing')}
                className="flex-1"
                disabled={existingFiles.length === 0}
              >
                更新现有文件
              </Button>
            </div>
          </div>

          {saveMode === 'new' ? (
            <div className="space-y-2">
              <label className="text-sm font-medium">文件名</label>
              <Input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="输入文件名..."
              />
              <p className="text-xs text-muted-foreground">
                文件将保存在本地，最多可保存20个文件
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium">选择文件</label>
              <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                <SelectTrigger>
                  <SelectValue placeholder="选择要更新的文件..." />
                </SelectTrigger>
                <SelectContent>
                  {existingFiles.map((file) => (
                    <SelectItem key={file.id} value={file.id}>
                      {file.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={onConfirmSave}>
            保存
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SaveToFileDialog;
