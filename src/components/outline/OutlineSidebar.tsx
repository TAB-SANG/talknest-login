
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  EditIcon, 
  Trash2Icon, 
  PlusIcon, 
  Check, 
  X, 
  FileText, 
  Settings, 
  Cloud,
  HardDrive,
  Upload
} from 'lucide-react';
import { OutlineFile } from '@/types/outline';
import { toast } from 'sonner';
import OutlineContentViewer from './OutlineContentViewer';
import OutlineFileUploadDialog from './OutlineFileUploadDialog';

interface OutlineSidebarProps {
  files: OutlineFile[];
  selectedFileId: string | null;
  onFileSelect: (id: string) => void;
  onFileView?: (file: OutlineFile) => void;
  onDeleteLocal: (id: string) => void;
  onDeleteCloud: (id: string) => Promise<void>;
  onRename: (id: string, newName: string) => void;
  onUpdate?: () => void;
  onFileUpload?: (title: string, content: string) => Promise<boolean>;
}

const OutlineSidebar: React.FC<OutlineSidebarProps> = ({
  files,
  selectedFileId,
  onFileSelect,
  onFileView,
  onDeleteLocal,
  onDeleteCloud,
  onRename,
  onUpdate,
  onFileUpload
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>('');
  const [viewerFile, setViewerFile] = useState<OutlineFile | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const handleStartRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const handleSaveRename = () => {
    if (editingId && editingName.trim()) {
      onRename(editingId, editingName.trim());
      setEditingId(null);
    } else {
      toast.error('名称不能为空');
    }
  };

  const handleCancelRename = () => {
    setEditingId(null);
  };

  const handleOpenViewer = (file: OutlineFile) => {
    setViewerFile(file);
    setViewerOpen(true);
  };

  const handleFileClick = (file: OutlineFile) => {
    if (file.isGeneratedOutline) {
      handleOpenViewer(file);
    } else {
      onFileSelect(file.id);
    }
  };

  const handleViewerUpdate = () => {
    if (onUpdate) {
      onUpdate();
    }
    setViewerOpen(false);
  };

  const handleFileUpload = async (title: string, content: string): Promise<boolean> => {
    if (onFileUpload) {
      return await onFileUpload(title, content);
    }
    return false;
  };

  const handleDelete = async (file: OutlineFile) => {
    if (file.isCloudFile) {
      await onDeleteCloud(file.id);
    } else {
      onDeleteLocal(file.id);
    }
  };

  const getFileIcon = (file: OutlineFile) => {
    if (file.isGeneratedOutline) {
      return <FileText className="h-4 w-4 text-blue-500" />;
    }
    return <Settings className="h-4 w-4 text-purple-500" />;
  };

  const getFileTypeLabel = (file: OutlineFile) => {
    if (file.isCloudFile) {
      return <Cloud className="h-3 w-3 text-green-500" />;
    }
    return <HardDrive className="h-3 w-3 text-gray-500" />;
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  return (

    <>
      <Card className="h-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center justify-between">
            大纲文件库
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7"
              onClick={() => setUploadDialogOpen(true)}
              title="上传大纲文件"
            >
              <Upload className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3">
          <ScrollArea className="h-[calc(100vh-210px)]">
            {files.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>暂无保存的大纲文件</p>
              </div>
            ) : (
              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center justify-between py-2 px-3 rounded-md cursor-pointer ${
                      selectedFileId === file.id
                        ? 'bg-primary/10 text-primary'
                        : 'hover:bg-muted'
                    }`}
                  >
                    {editingId === file.id ? (
                      <div className="flex items-center space-x-2 w-full">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="h-8"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleSaveRename();
                            } else if (e.key === 'Escape') {
                              handleCancelRename();
                            }
                          }}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={handleSaveRename}
                          className="h-8 w-8"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={handleCancelRename}
                          className="h-8 w-8"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div
                          className="flex-1 truncate flex items-center gap-2"
                          onClick={() => handleFileClick(file)}
                        >
                          {getFileIcon(file)}
                          <div className="flex-1 truncate">
                            <div className="flex items-center gap-1">
                              <span className="truncate" title={file.name}>
                                {file.name}
                              </span>
                              {getFileTypeLabel(file)}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {formatDate(file.createdAt)}
                            </p>
                            {file.isCloudFile && (
                              <Badge variant="secondary" className="text-xs mt-1">
                                云端文件
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          {file.isGeneratedOutline && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onFileView) {
                                  onFileView(file);
                                }
                              }}
                              className="h-8 w-8 opacity-70 hover:opacity-100"
                              title="查看大纲内容"
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                          )}
                          {!file.isCloudFile && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStartRename(file.id, file.name);
                              }}
                              className="h-8 w-8 opacity-70 hover:opacity-100"
                            >
                              <EditIcon className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(file);
                            }}
                            className="h-8 w-8 text-destructive opacity-70 hover:opacity-100"
                          >
                            <Trash2Icon className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <OutlineContentViewer
        file={viewerFile}
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        onUpdate={handleViewerUpdate}
      />

      <OutlineFileUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onUpload={handleFileUpload}
      />
    </>
  );
};

export default OutlineSidebar;
