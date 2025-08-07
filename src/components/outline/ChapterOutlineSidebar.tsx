import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  MoreVertical, 
  FileText, 
  Trash2, 
  Edit, 
  Download,
  Plus,
  Clock,
  Hash,
  Cloud,
  CloudUpload
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ChapterOutlineFile } from '@/types/outline';
import ChapterOutlineCloudSync from './ChapterOutlineCloudSync';
import { Badge } from '@/components/ui/badge';
import { useCloudChapterOutline } from '@/hooks/outline/useCloudChapterOutline';

interface ChapterOutlineSidebarProps {
  files: ChapterOutlineFile[];
  selectedFileId: string | null;
  onFileSelect: (fileId: string) => void;
  onDelete: (fileId: string) => void;
  onRename: (fileId: string, newName: string) => void;
  onExport: (fileId: string) => void;
  onCreate: (name: string) => void;
  onRefresh?: () => void;
}

const ChapterOutlineSidebar: React.FC<ChapterOutlineSidebarProps> = ({
  files,
  selectedFileId,
  onFileSelect,
  onDelete,
  onRename,
  onExport,
  onCreate,
  onRefresh
}) => {
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; fileId: string; fileName: string }>({
    isOpen: false,
    fileId: '',
    fileName: ''
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [newFileName, setNewFileName] = useState('');
  const [showCreateInput, setShowCreateInput] = useState(false);
  const [showCloudSync, setShowCloudSync] = useState(false);
  
  const { isLoggedIn, uploadToCloud } = useCloudChapterOutline();

  const handleDeleteClick = (file: ChapterOutlineFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteDialog({
      isOpen: true,
      fileId: file.id,
      fileName: file.name
    });
  };

  const handleDeleteConfirm = () => {
    onDelete(deleteDialog.fileId);
    setDeleteDialog({ isOpen: false, fileId: '', fileName: '' });
  };

  const handleEditClick = (file: ChapterOutlineFile, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(file.id);
    setEditingName(file.name);
  };

  const handleEditSubmit = (fileId: string) => {
    if (editingName.trim()) {
      onRename(fileId, editingName.trim());
    }
    setEditingId(null);
    setEditingName('');
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleExportClick = (file: ChapterOutlineFile, e: React.MouseEvent) => {
    e.stopPropagation();
    onExport(file.id);
  };

  const handleCreateSubmit = () => {
    if (newFileName.trim()) {
      onCreate(newFileName.trim());
      setNewFileName('');
      setShowCreateInput(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">章纲文件库</h3>
          <Button
            size="sm"
            onClick={() => setShowCreateInput(true)}
            disabled={showCreateInput}
          >
            <Plus className="h-4 w-4 mr-1" />
            新建
          </Button>
        </div>

        {showCreateInput && (
          <div className="space-y-2">
            <Input
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="输入章纲文件名"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCreateSubmit();
                } else if (e.key === 'Escape') {
                  setShowCreateInput(false);
                  setNewFileName('');
                }
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleCreateSubmit}>
                创建
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => {
                  setShowCreateInput(false);
                  setNewFileName('');
                }}
              >
                取消
              </Button>
            </div>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {files.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无章纲文件</p>
              <p className="text-sm">点击"新建"创建第一个章纲文件</p>
            </div>
          ) : (
            files.map((file) => (
              <Card
                key={file.id}
                className={`cursor-pointer transition-colors hover:bg-accent ${
                  selectedFileId === file.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => onFileSelect(file.id)}
              >
                <CardHeader className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      {editingId === file.id ? (
                        <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleEditSubmit(file.id);
                              } else if (e.key === 'Escape') {
                                handleEditCancel();
                              }
                            }}
                            className="text-sm"
                            autoFocus
                          />
                          <div className="flex gap-1">
                            <Button size="sm" onClick={() => handleEditSubmit(file.id)}>
                              保存
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleEditCancel}>
                              取消
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <h4 className="font-medium text-sm truncate" title={file.name}>
                            {file.name}
                          </h4>
                          {file.sourceOutlineName && (
                            <p className="text-xs text-muted-foreground truncate">
                              来源: {file.sourceOutlineName}
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    {editingId !== file.id && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => handleEditClick(file, e)}>
                            <Edit className="h-4 w-4 mr-2" />
                            重命名
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => handleExportClick(file, e)}>
                            <Download className="h-4 w-4 mr-2" />
                            导出
                          </DropdownMenuItem>
                          {isLoggedIn && !file.isCloudFile && (
                            <DropdownMenuItem 
                              onClick={async (e) => {
                                e.stopPropagation();
                                const success = await uploadToCloud(file);
                                if (success && onRefresh) {
                                  onRefresh();
                                }
                              }}
                            >
                              <CloudUpload className="h-4 w-4 mr-2" />
                              上传到云端
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={(e) => handleDeleteClick(file, e)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            删除
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </CardHeader>

                {editingId !== file.id && (
                  <CardContent className="p-3 pt-0">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Hash className="h-3 w-3" />
                          <span>{file.totalChapters}章</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(file.updatedAt)}</span>
                        </div>
                        {file.isCloudFile && (
                          <Badge variant="secondary" className="text-xs">
                            <Cloud className="h-2 w-2 mr-1" />
                            云端
                          </Badge>
                        )}
                      </div>
                  </CardContent>
                )}
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* 云端同步功能 */}
      {isLoggedIn && (
        <div className="p-4 border-t">
          <Button
            onClick={() => setShowCloudSync(!showCloudSync)}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <Cloud className="h-4 w-4 mr-2" />
            云端同步
          </Button>
          
          {showCloudSync && (
            <div className="mt-4">
              <ChapterOutlineCloudSync
                localFiles={files}
                onUploadSuccess={() => {
                  onRefresh?.();
                  setShowCloudSync(false);
                }}
                onLoadSuccess={() => {
                  onRefresh?.();
                }}
              />
            </div>
          )}
        </div>
      )}

      <AlertDialog open={deleteDialog.isOpen} onOpenChange={(open) => !open && setDeleteDialog({ isOpen: false, fileId: '', fileName: '' })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除章纲文件 "{deleteDialog.fileName}" 吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ChapterOutlineSidebar;