
import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, X, Save, Trash2, Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { toast } from 'sonner';

interface TagDimensionsSidebarProps {
  files: TagDimensionsFile[];
  onFileSelect: (file: TagDimensionsFile) => void;
  onFileDelete: (id: string) => void;
  onFileRename: (id: string, newName: string) => void;
  selectedFileId: string | null;
  onRefreshFiles: () => void;
}

const TagDimensionsSidebar: React.FC<TagDimensionsSidebarProps> = ({
  files,
  onFileSelect,
  onFileDelete,
  onFileRename,
  selectedFileId,
  onRefreshFiles
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);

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
                      <span 
                        className="flex-1 truncate" 
                        onDoubleClick={(e) => handleRenameStart(file, e)}
                      >
                        {file.name}
                      </span>
                    )}
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-50 hover:opacity-100"
                        onClick={(e) => handleDeleteClick(file.id, e)}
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
    </div>
  );
};

export default TagDimensionsSidebar;
