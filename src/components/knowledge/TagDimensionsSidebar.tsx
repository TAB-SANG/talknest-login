
import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { toast } from 'sonner';
import { SidebarSimple } from '@/components/ui/sidebar-simple';
import { FileItem } from '@/components/knowledge/TagSidebarComponents';
import MaximizedEditorDialog from '@/components/common/MaximizedEditorDialog';
import DeletableTag from './DeletableTag';

interface TagDimensionsSidebarProps {
  files: TagDimensionsFile[];
  onFileSelect: (file: TagDimensionsFile) => void;
  onFileDelete: (id: string) => void;
  onFileRename: (id: string, newName: string) => void;
  onFileContentEdit?: (id: string, newContent: string, tags: string[]) => void;
  selectedFileId: string | null;
  onRefreshFiles: () => void;
}

const TagDimensionsSidebar: React.FC<TagDimensionsSidebarProps> = ({
  files,
  onFileSelect,
  onFileDelete,
  onFileRename,
  onFileContentEdit,
  selectedFileId,
  onRefreshFiles
}) => {
  // 状态管理
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState('');
  const [editingTags, setEditingTags] = useState<string[]>([]);
  const [fileToEdit, setFileToEdit] = useState<TagDimensionsFile | null>(null);

  // 文件重命名处理
  const handleRenameStart = (file: TagDimensionsFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFileId(file.id);
    setNewFileName(file.name);
  };

  const handleRenameSubmit = (id: string) => {
    if (newFileName.trim()) {
      onFileRename(id, newFileName.trim());
    }
    setEditingFileId(null);
  };

  const handleRenameCancel = () => {
    setEditingFileId(null);
  };

  // 文件删除处理
  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFileToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (fileToDelete) {
      onFileDelete(fileToDelete);
      setIsDeleteDialogOpen(false);
      setFileToDelete(null);
    }
  };

  // 文件编辑处理
  const handleEditClick = (file: TagDimensionsFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setFileToEdit(file);
    setEditingContent(file.content);
    setEditingTags(file.tags || []);
    setIsEditDialogOpen(true);
  };

  // 标签管理
  const addTag = (tag: string) => {
    if (tag && !editingTags.includes(tag)) {
      setEditingTags([...editingTags, tag]);
    }
  };

  const removeTag = (tag: string) => {
    setEditingTags(editingTags.filter(t => t !== tag));
  };

  // 从标签更新内容，确保内容与标签保持同步
  const updateContentFromTags = () => {
    const newContent = `以下是生成的标签维度，请在写作时参考这些维度：\n${editingTags.join('，')}`;
    setEditingContent(newContent);
    toast.success('已从标签更新内容');
  };

  // 保存编辑的内容和标签
  const handleSaveEdit = async (content: string, title: string): Promise<boolean> => {
    if (fileToEdit && onFileContentEdit) {
      try {
        onFileContentEdit(fileToEdit.id, content, editingTags);
        setEditingContent(content);
        toast.success("文件内容已更新");
        return true;
      } catch (error) {
        toast.error('保存失败');
        return false;
      }
    }
    return false;
  };

  return (
    <SidebarSimple title="标签维度文件">
      {files.length === 0 ? (
        <div className="p-4 text-center text-muted-foreground">
          <FileText className="mx-auto h-8 w-8 opacity-50 mb-2" />
          <p className="text-sm">没有保存的文件</p>
        </div>
      ) : (
        <ul className="space-y-1 p-2">
          {files.map(file => (
            <FileItem
              key={file.id}
              id={file.id}
              name={file.name}
              isSelected={selectedFileId === file.id}
              createdAt={file.createdAt}
              isEditing={editingFileId === file.id}
              newFileName={newFileName}
              onSelect={() => onFileSelect(file)}
              onEditClick={(e) => handleEditClick(file, e)}
              onDeleteClick={(e) => handleDeleteClick(file.id, e)}
              onRenameClick={(e) => handleRenameStart(file, e)}
              onFileNameChange={(e) => setNewFileName(e.target.value)}
              onRenameSubmit={() => handleRenameSubmit(file.id)}
              onRenameCancel={handleRenameCancel}
            />
          ))}
        </ul>
      )}

      {/* 删除确认对话框 */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>确定要删除这个文件吗？此操作不可撤销。</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑文件内容对话框 */}
      <MaximizedEditorDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        title={fileToEdit?.name || '编辑文件'}
        content={editingContent}
        onSave={handleSaveEdit}
        autoSave={true}
        fileType="tag"
        additionalActions={
          <div className="flex items-center gap-2">
            <div className="flex flex-wrap gap-1 max-w-md">
              {editingTags.map(tag => (
                <DeletableTag key={tag} tag={tag} onDelete={removeTag} />
              ))}
            </div>
            <Input
              placeholder="添加标签..."
              className="w-32"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const target = e.target as HTMLInputElement;
                  addTag(target.value.trim());
                  target.value = '';
                }
              }}
            />
            <Button onClick={updateContentFromTags} variant="outline" size="sm">
              从标签更新
            </Button>
          </div>
        }
      />
    </SidebarSimple>
  );
};

export default TagDimensionsSidebar;
