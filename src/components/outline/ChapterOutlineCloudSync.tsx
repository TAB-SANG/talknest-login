import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Cloud, 
  Upload, 
  Download, 
  Loader2,
  FileText,
  Clock,
  Hash
} from 'lucide-react';
import { ChapterOutlineFile } from '@/types/outline';
import { useCloudChapterOutline } from '@/hooks/outline/useCloudChapterOutline';
import { toast } from 'sonner';

interface ChapterOutlineCloudSyncProps {
  localFiles: ChapterOutlineFile[];
  onUploadSuccess?: () => void;
  onLoadSuccess?: (cloudFiles: ChapterOutlineFile[]) => void;
}

const ChapterOutlineCloudSync: React.FC<ChapterOutlineCloudSyncProps> = ({
  localFiles,
  onUploadSuccess,
  onLoadSuccess
}) => {
  const {
    isCloudLoading,
    isSyncing,
    isLoggedIn,
    uploadToCloud,
    loadFromCloud,
    smartSync
  } = useCloudChapterOutline();

  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [cloudFiles, setCloudFiles] = useState<ChapterOutlineFile[]>([]);
  const [showCloudFiles, setShowCloudFiles] = useState(false);

  if (!isLoggedIn) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            章纲云端同步
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">请先登录以使用云端同步功能</p>
        </CardContent>
      </Card>
    );
  }

  const handleFileSelect = (fileId: string, checked: boolean) => {
    const newSelection = new Set(selectedFiles);
    if (checked) {
      newSelection.add(fileId);
    } else {
      newSelection.delete(fileId);
    }
    setSelectedFiles(newSelection);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedFiles(new Set(localFiles.filter(f => !f.isCloudFile).map(f => f.id)));
    } else {
      setSelectedFiles(new Set());
    }
  };

  const handleUploadSelected = async () => {
    const filesToUpload = localFiles.filter(f => selectedFiles.has(f.id));
    
    if (filesToUpload.length === 0) {
      toast.error('请选择要上传的章纲文件');
      return;
    }

    let success = 0;
    let failed = 0;

    for (const file of filesToUpload) {
      const result = await uploadToCloud(file);
      if (result) {
        success++;
      } else {
        failed++;
      }
    }

    if (failed === 0) {
      toast.success(`成功上传 ${success} 个章纲文件`);
      setSelectedFiles(new Set());
      onUploadSuccess?.();
    } else {
      toast.warning(`上传完成：成功 ${success} 个，失败 ${failed} 个`);
    }
  };

  const handleLoadFromCloud = async () => {
    const files = await loadFromCloud();
    setCloudFiles(files);
    setShowCloudFiles(true);
    onLoadSuccess?.(files);
  };

  const handleSmartSync = async () => {
    const success = await smartSync(localFiles);
    if (success) {
      onUploadSuccess?.();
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

  const localOnlyFiles = localFiles.filter(f => !f.isCloudFile);
  const allSelected = localOnlyFiles.length > 0 && selectedFiles.size === localOnlyFiles.length;
  const someSelected = selectedFiles.size > 0 && selectedFiles.size < localOnlyFiles.length;

  return (
    <div className="space-y-4">
      {/* 上传本地文件到云端 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              上传章纲到云端
            </div>
            <Badge variant="outline">{localOnlyFiles.length} 个本地文件</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {localOnlyFiles.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              暂无本地章纲文件可上传
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="select-all"
                    checked={allSelected}
                    onCheckedChange={handleSelectAll}
                    className={someSelected ? "data-[state=checked]:bg-primary" : ""}
                  />
                  <label htmlFor="select-all" className="text-sm font-medium">
                    全选 ({selectedFiles.size}/{localOnlyFiles.length})
                  </label>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleUploadSelected}
                    disabled={selectedFiles.size === 0 || isCloudLoading}
                    size="sm"
                  >
                    {isCloudLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    上传选中
                  </Button>
                  <Button
                    onClick={handleSmartSync}
                    disabled={isSyncing || localOnlyFiles.length === 0}
                    variant="outline"
                    size="sm"
                  >
                    {isSyncing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    智能同步
                  </Button>
                </div>
              </div>

              <ScrollArea className="h-48 border rounded-md p-2">
                <div className="space-y-2">
                  {localOnlyFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center space-x-3 p-2 rounded-md hover:bg-accent"
                    >
                      <Checkbox
                        checked={selectedFiles.has(file.id)}
                        onCheckedChange={(checked) => handleFileSelect(file.id, checked as boolean)}
                      />
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            <span>{file.totalChapters}章</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(file.updatedAt || file.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </>
          )}
        </CardContent>
      </Card>

      {/* 从云端加载文件 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            从云端加载章纲
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              onClick={handleLoadFromCloud}
              disabled={isCloudLoading}
              variant="outline"
            >
              {isCloudLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              加载云端文件
            </Button>
            {showCloudFiles && (
              <Badge variant="outline">
                找到 {cloudFiles.length} 个云端文件
              </Badge>
            )}
          </div>

          {showCloudFiles && cloudFiles.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-2">
                云端章纲文件已加载到本地，可在文件列表中查看
              </p>
              <ScrollArea className="h-32 border rounded-md p-2">
                <div className="space-y-1">
                  {cloudFiles.map((file) => (
                    <div key={file.id} className="flex items-center gap-2 text-sm">
                      <FileText className="h-3 w-3" />
                      <span className="flex-1 truncate">{file.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {file.totalChapters}章
                      </Badge>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ChapterOutlineCloudSync;