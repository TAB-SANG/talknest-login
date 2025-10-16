
import React from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { TagItem } from './TagSidebarComponents';

interface DeleteDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete: () => void;
}

export const DeleteConfirmDialog: React.FC<DeleteDialogProps> = ({
  isOpen,
  onOpenChange,
  onConfirmDelete
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p>确定要删除这个文件吗？此操作不可撤销。</p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button variant="destructive" onClick={onConfirmDelete}>
            删除
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface EditDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  fileToEdit: TagDimensionsFile | null;
  editingContent: string;
  editingTags: string[];
  newTagInput: string;
  onEditingContentChange: (content: string) => void;
  onNewTagInputChange: (input: string) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onConfirmEdit: () => void;
}

export const EditFileDialog: React.FC<EditDialogProps> = ({
  isOpen,
  onOpenChange,
  fileToEdit,
  editingContent,
  editingTags,
  newTagInput,
  onEditingContentChange,
  onNewTagInputChange,
  onAddTag,
  onRemoveTag,
  onConfirmEdit
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>编辑文件内容</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">文件名</label>
            <Input
              value={fileToEdit?.name || ''}
              readOnly
              className="bg-muted"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">标签</label>
            <div className="flex flex-wrap gap-2 p-2 border rounded-md">
              {editingTags.map((tag, index) => (
                <TagItem 
                  key={index}
                  tag={tag}
                  onDelete={onRemoveTag}
                />
              ))}
              <div className="flex items-center">
                <Input
                  value={newTagInput}
                  onChange={(e) => onNewTagInputChange(e.target.value)}
                  placeholder="添加新标签..."
                  className="text-sm h-8"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onAddTag(newTagInput);
                    }
                  }}
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="ml-2" 
                  onClick={() => onAddTag(newTagInput)}
                >
                  添加
                </Button>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">文件内容</label>
            <Textarea
              value={editingContent}
              onChange={(e) => onEditingContentChange(e.target.value)}
              rows={5}
            />
            <p className="text-xs text-muted-foreground">提示：您可以直接编辑内容，也可以通过添加或删除标签来自动更新内容。</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={onConfirmEdit}>
            <Save className="mr-2 h-4 w-4" />
            保存
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const TagDimensionsDialogs = {
  DeleteConfirmDialog,
  EditFileDialog
};
