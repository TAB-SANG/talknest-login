import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CloudFile, UnifiedCloudService } from '@/services/UnifiedCloudService';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { 
  Cloud, 
  Trash2, 
  Download, 
  BookOpen, 
  FileText, 
  List as ListIcon, 
  Calendar, 
  Package, 
  BookmarkMinus, 
  Copy,
  Loader2,
  Upload
} from 'lucide-react';
import DuplicateFileDialog from './DuplicateFileDialog';
import { DuplicateNameDialog } from './DuplicateNameDialog';
import { useCloudFileLoad } from '@/hooks/useCloudFileLoad';

export const V2CloudFileManager: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('novel');

  // 使用云端文件加载hook
  const {
    showDuplicateDialog,
    setShowDuplicateDialog,
    duplicateFileName,
    checkAndLoad,
    handleOverwrite,
    handleCreateCopy,
    handleCancel
  } = useCloudFileLoad();

  // 加载云端文件
  const loadFiles = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const cloudService = new UnifiedCloudService(user.id);
      const cloudFiles = await cloudService.loadAllFiles();
      setFiles(cloudFiles);
    } catch (error) {
      console.error('加载云端文件失败:', error);
      toast.error('加载云端文件失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [user]);

  // 删除文件
  const handleDelete = async (file: CloudFile) => {
    if (!user || !confirm(`确定要删除"${file.name}"吗？`)) return;

    setDeletingFileId(file.id);
    try {
      const cloudService = new UnifiedCloudService(user.id);
      const success = await cloudService.deleteFile(file.id);
      
      if (success) {
        toast.success('删除成功');
        await loadFiles();
      } else {
        toast.error('删除失败');
      }
    } catch (error) {
      console.error('删除失败:', error);
      toast.error('删除失败');
    } finally {
      setDeletingFileId(null);
    }
  };

  // 加载到库
  const handleLoadToLibrary = (file: CloudFile) => {
    checkAndLoad(file, (fileToLoad, copyName) => {
      const routes: Record<string, string> = {
        novel: '/v2/novels',
        outline: '/v2/outlines',
        detailed: '/v2/detailed-outlines',
        chapter: '/v2/chapter-outlines',
        material: '/v2/materials',
        summary: '/v2/summaries',
        imitation: '/v2/imitations'
      };

      const route = routes[fileToLoad.type];
      if (route) {
        navigate(route, { 
          state: { 
            cloudFile: fileToLoad, 
            loadAction: 'loadCloudFile',
            copyName: copyName // 传递副本名称
          } 
        });
      }
    });
  };

  // 获取文件图标
  const getFileIcon = (type: string) => {
    const icons: Record<string, any> = {
      novel: BookOpen,
      outline: FileText,
      detailed: ListIcon,
      chapter: Calendar,
      material: Package,
      summary: BookmarkMinus,
      imitation: Copy
    };
    return icons[type] || FileText;
  };

  // 获取文件类型标签
  const getFileTypeLabel = (type: string, subtype?: string) => {
    const typeLabels: Record<string, string> = {
      novel: '小说',
      outline: '大纲',
      detailed: '卷岗',
      chapter: '章纲',
      material: '素材',
      summary: '摘要',
      imitation: '仿写'
    };

    const subtypeLabels: Record<string, string> = {
      rules: '规则',
      generated: '生成',
      original: '原文',
      complete: '完整'
    };

    const typeLabel = typeLabels[type] || type;
    const subtypeLabel = subtype ? `-${subtypeLabels[subtype] || subtype}` : '';
    
    return typeLabel + subtypeLabel;
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 按类型和侧边分组文件
  const groupFilesByType = () => {
    const grouped: Record<string, { left: CloudFile[]; right: CloudFile[] }> = {
      novel: { left: [], right: [] },
      outline: { left: [], right: [] },
      detailed: { left: [], right: [] },
      chapter: { left: [], right: [] },
      material: { left: [], right: [] },
      summary: { left: [], right: [] },
      imitation: { left: [], right: [] }
    };

    files.forEach(file => {
      if (grouped[file.type]) {
        // 规则/原文 -> 左侧，生成/完整 -> 右侧
        if (file.subtype === 'rules' || file.subtype === 'original') {
          grouped[file.type].left.push(file);
        } else {
          grouped[file.type].right.push(file);
        }
      }
    });

    return grouped;
  };

  const groupedFiles = groupFilesByType();

  // 渲染文件卡片
  const renderFileCard = (file: CloudFile) => {
    const IconComponent = getFileIcon(file.type);
    const isDeleting = deletingFileId === file.id;

    return (
      <Card key={file.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <IconComponent className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium truncate mb-1">{file.name}</h4>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="secondary" className="text-xs">
                  {getFileTypeLabel(file.type, file.subtype)}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDate(file.updatedAt)}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleLoadToLibrary(file)}
                className="h-8"
              >
                加载到库
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(file)}
                disabled={isDeleting}
                className="h-8 text-destructive hover:text-destructive"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <p className="text-muted-foreground">请先登录</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* 标题栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Cloud className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">云端文件</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadFiles}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              加载中...
            </>
          ) : (
            '刷新'
          )}
        </Button>
      </div>

      {/* 文件列表 */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="novel">小说</TabsTrigger>
          <TabsTrigger value="outline">大纲</TabsTrigger>
          <TabsTrigger value="detailed">卷岗</TabsTrigger>
          <TabsTrigger value="chapter">章纲</TabsTrigger>
          <TabsTrigger value="material">素材</TabsTrigger>
          <TabsTrigger value="summary">摘要</TabsTrigger>
          <TabsTrigger value="imitation">仿写</TabsTrigger>
        </TabsList>

        {Object.entries(groupedFiles).map(([type, sides]) => {
          const allFiles = [...sides.left, ...sides.right];
          const isNovelType = type === 'novel';
          
          return (
            <TabsContent key={type} value={type} className="space-y-4">
              {/* 检查是否有文件 */}
              {allFiles.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-12">
                    <Upload className="w-12 h-12 text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">暂无云端文件</p>
                  </CardContent>
                </Card>
              ) : isNovelType ? (
                // 小说类型：单列显示
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-muted-foreground">小说文件</h3>
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-3 pr-4">
                      {allFiles.map(renderFileCard)}
                    </div>
                  </ScrollArea>
                </div>
              ) : (
                // 其他类型：左右两列显示
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 左侧：规则/原文 */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">
                      {type === 'outline' || type === 'detailed' || type === 'chapter' 
                        ? '规则文件' 
                        : '原文文件'}
                    </h3>
                    <ScrollArea className="h-[500px]">
                      <div className="space-y-3 pr-4">
                        {sides.left.length > 0 ? (
                          sides.left.map(renderFileCard)
                        ) : (
                          <Card>
                            <CardContent className="flex items-center justify-center p-8">
                              <p className="text-sm text-muted-foreground">暂无文件</p>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* 右侧：生成/完整 */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground">生成文件</h3>
                    <ScrollArea className="h-[500px]">
                      <div className="space-y-3 pr-4">
                        {sides.right.length > 0 ? (
                          sides.right.map(renderFileCard)
                        ) : (
                          <Card>
                            <CardContent className="flex items-center justify-center p-8">
                              <p className="text-sm text-muted-foreground">暂无文件</p>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      {/* 同名文件对话框 */}
      <DuplicateNameDialog
        open={showDuplicateDialog}
        onOpenChange={setShowDuplicateDialog}
        fileName={duplicateFileName}
        onOverwrite={handleOverwrite}
        onCreateCopy={handleCreateCopy}
        onCancel={handleCancel}
      />
    </div>
  );
};
