
import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, X, Save, Trash2, Folder, FileText, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { toast } from 'sonner';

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
  const [isExpanded, setIsExpanded] = useState(true);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState('');
  const [editingTags, setEditingTags] = useState<string[]>([]);
  const [fileToEdit, setFileToEdit] = useState<TagDimensionsFile | null>(null);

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

  const handleEditClick = (file: TagDimensionsFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setFileToEdit(file);
    setEditingContent(file.content);
    setEditingTags(file.tags || []);
    setIsEditDialogOpen(true);
  };

  const confirmEdit = () => {
    if (fileToEdit && onFileContentEdit) {
      onFileContentEdit(fileToEdit.id, editingContent, editingTags);
      setIsEditDialogOpen(false);
      setFileToEdit(null);
    }
  };

  // Extract tags from content
  const extractTagsFromContent = (content: string) => {
    const tagMatch = content.match(/以下是生成的标签维度，请在写作时参考这些维度：\n(.+)/);
    if (tagMatch && tagMatch[1]) {
      return tagMatch[1].split('，').map(tag => tag.trim()).filter(Boolean);
    }
    return [];
  };

  // Update content based on tags
  const updateContentFromTags = () => {
    const newContent = `以下是生成的标签维度，请在写作时参考这些维度：\n${editingTags.join('，')}`;
    setEditingContent(newContent);
  };

  // Add a tag to the editing tags
  const addTag = (tag: string) => {
    if (tag && !editingTags.includes(tag)) {
      const newTags = [...editingTags, tag];
      setEditingTags(newTags);
      // Update content after adding tag
      setEditingContent(`以下是生成的标签维度，请在写作时参考这些维度：\n${newTags.join('，')}`);
    }
  };

  // Remove a tag from the editing tags
  const removeTag = (tag: string) => {
    const newTags = editingTags.filter(t => t !== tag);
    setEditingTags(newTags);
    // Update content after removing tag
    setEditingContent(`以下是生成的标签维度，请在写作时参考这些维度：\n${newTags.join('，')}`);
  };

  return (
    <div className={`border-l transition-all ${isExpanded ? 'w-72' : 'w-10'} h-full flex flex-col bg-background`}>
      <div className="p-2 border-b flex items-center justify-between">
        {isExpanded && <h3 className="text-sm font-medium">标签维度文件</h3>}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsExpanded(!isExpanded)}
          className="h-8 w-8"
        >
          {isExpanded ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {isExpanded && (
        <div className="overflow-y-auto flex-1">
          {files.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              <Folder className="mx-auto h-8 w-8 opacity-50 mb-2" />
              <p className="text-sm">没有保存的文件</p>
            </div>
          ) : (
            <ul className="space-y-1 p-2">
              {files.map(file => (
                <li 
                  key={file.id}
                  className={`rounded-md p-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors ${
                    selectedFileId === file.id ? 'bg-accent text-accent-foreground' : ''
                  }`}
                  onClick={() => onFileSelect(file)}
                >
                  <div className="flex items-center justify-between">
                    {editingFileId === file.id ? (
                      <Input
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        onBlur={() => handleRenameSubmit(file.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameSubmit(file.id);
                          if (e.key === 'Escape') setEditingFileId(null);
                        }}
                        autoFocus
                        className="h-6 text-xs py-0 px-1"
                      />
                    ) : (
                      <div className="flex items-center gap-2 flex-1 truncate">
                        <FileText className="h-4 w-4 flex-shrink-0" />
                        <span 
                          className="flex-1 truncate" 
                          onDoubleClick={(e) => handleRenameStart(file, e)}
                        >
                          {file.name}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-50 hover:opacity-100"
                        onClick={(e) => handleEditClick(file, e)}
                        title="编辑文件内容"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-50 hover:opacity-100"
                        onClick={(e) => handleDeleteClick(file.id, e)}
                        title="删除文件"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {new Date(file.createdAt).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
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
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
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
                  <div key={index} className="flex items-center bg-primary/10 text-primary rounded-full px-3 py-1 text-sm">
                    <span>{tag}</span>
                    <button
                      onClick={() => removeTag(tag)}
                      className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-primary/20"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <Input
                  placeholder="添加新标签..."
                  className="text-sm h-8"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addTag((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">文件内容</label>
              <Textarea
                value={editingContent}
                onChange={(e) => setEditingContent(e.target.value)}
                rows={5}
              />
              <p className="text-xs text-muted-foreground">提示：您可以直接编辑内容，也可以通过添加或删除标签来自动更新内容。</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={confirmEdit}>
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TagDimensionsSidebar;
