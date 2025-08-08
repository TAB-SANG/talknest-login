import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Cloud, 
  Trash2, 
  FileText, 
  Settings, 
  RefreshCw,
  Loader2,
  Download,
  BookOpen,
  Tags,
  PenTool
} from 'lucide-react';
import { toast } from 'sonner';
import { UnifiedCloudService, CloudFile } from '@/services/UnifiedCloudService';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import OverwriteConfirmDialog from '@/components/cloud/OverwriteConfirmDialog';

const UnifiedCloudManager: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState<string | null>(null);
  const [overwriteDialog, setOverwriteDialog] = useState<{
    isOpen: boolean;
    fileName: string;
    fileType: string;
    pendingAction: (() => void) | null;
  }>({
    isOpen: false,
    fileName: '',
    fileType: '',
    pendingAction: null
  });

  // 加载云端文件
  const loadCloudFiles = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const cloudService = new UnifiedCloudService(user.id);
      const cloudFiles = await cloudService.loadAllFiles();
      setFiles(cloudFiles);
      console.log('加载云端文件:', cloudFiles.length, '个');
      console.log('文件详情:', cloudFiles.map(f => ({ name: f.name, type: f.type, size: f.size, contentLength: JSON.stringify(f.content).length })));
    } catch (error) {
      console.error('加载云端文件失败:', error);
      toast.error('加载云端文件失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除云端文件
  const deleteCloudFile = async (file: CloudFile) => {
    if (!user) return;

    try {
      setDeleting(file.id);
      const cloudService = new UnifiedCloudService(user.id);
      const success = await cloudService.deleteFile(file.id);
      
      if (success) {
        toast.success(`文件 "${file.name}" 已删除`);
        await loadCloudFiles();
      } else {
        toast.error('删除文件失败');
      }
    } catch (error) {
      console.error('删除云端文件失败:', error);
      toast.error('删除文件失败');
    } finally {
      setDeleting(null);
    }
  };

  // 处理覆盖确认
  const handleOverwriteConfirm = () => {
    if (overwriteDialog.pendingAction) {
      overwriteDialog.pendingAction();
    }
    setOverwriteDialog({
      isOpen: false,
      fileName: '',
      fileType: '',
      pendingAction: null
    });
  };

  // 处理覆盖取消
  const handleOverwriteCancel = () => {
    setOverwriteDialog({
      isOpen: false,
      fileName: '',
      fileType: '',
      pendingAction: null
    });
    toast.info('文件加载已取消');
  };

  // 加载文件到对应的库
  const loadFileToLibrary = async (file: CloudFile) => {
    try {
      setLoadingFile(file.id);
      
      console.log('开始加载文件到库:', file.name, '类型:', file.type, '子类型:', file.subtype);
      console.log('文件内容结构分析:');
      console.log('- 内容根键:', Object.keys(file.content));
      console.log('- 文件大小:', file.size, 'bytes');
      
      // 分析文件内容结构
      const content = file.content;
      if (content.rules) {
        console.log('- 检测到 rules 数组，长度:', content.rules.length);
      }
      if (content.outline) {
        console.log('- 检测到 outline 字符串，长度:', content.outline.length);
      }
      if (content.outlines) {
        console.log('- 检测到 outlines 对象，包含项目:', Object.keys(content.outlines).length);
      }
      if (content.summary) {
        console.log('- 检测到 summary 对象:', content.summary);
      }

      // 直接导航，让目标页面处理重复检查逻辑
      const navigateToTarget = () => {
        switch (file.type) {
          case 'novel':
            console.log('导航到小说编辑器，传递数据:', file.content);
            navigate('/novel-editor', { 
              state: { 
                cloudFile: file,
                loadAction: 'load_novel'
              } 
            });
            break;
          
          case 'settings':
            console.log('导航到设置页面，传递数据:', file.content);
            navigate('/settings', { 
              state: { 
                cloudFile: file,
                loadAction: 'loadCloudFile'
              } 
            });
            break;
          
          case 'outline':
            console.log('导航到大纲库，传递数据');
            console.log('大纲文件子类型:', file.subtype);
            
            // 对于大纲文件，需要根据子类型处理不同的数据结构
            if (file.subtype === 'rules') {
              // 规则文件包含rules数组
              console.log('处理规则文件，规则数量:', content.rules?.length || 0);
              navigate('/outline-library', { 
                state: { 
                  cloudFile: file,
                  loadAction: 'loadCloudRules',
                  rules: content.rules || [],
                  fileName: content.fileName || file.name
                } 
              });
            } else if (file.subtype === 'generated') {
              // 生成的大纲包含outline文本
              console.log('处理生成的大纲文件，内容长度:', content.outline?.length || 0);
              navigate('/outline-library', { 
                state: { 
                  cloudFile: file,
                  loadAction: 'loadCloudOutline',
                  outlineContent: content.outline || '',
                  fileName: content.fileName || file.name
                } 
              });
            } else {
              // 默认处理，让目标页面自己解析
              console.log('使用默认处理方式，让目标页面解析文件内容');
              navigate('/outline-library', { 
                state: { 
                  cloudFile: file,
                  loadAction: 'loadCloudFile'
                } 
              });
            }
            break;
          
          case 'chapter_outline':
            console.log('导航到章纲库（嵌入于大纲规则库右侧），传递数据:', file.content);
            navigate('/outline-library', { 
              state: { 
                cloudFile: file,
                loadAction: 'loadCloudChapterOutline'
              } 
            });
            break;
          
          case 'tags':
            console.log('导航到知识库，传递数据:', file.content);
            navigate('/knowledge-base', { 
              state: { 
                cloudFile: file,
                loadAction: 'loadCloudFile'
              } 
            });
            break;
          
          default:
            console.error('不支持的文件类型:', file.type);
            toast.error('不支持的文件类型');
        }
      };

      // 直接导航，目标页面会处理重复检查
      navigateToTarget();
      
    } catch (error) {
      console.error('加载文件失败:', error);
      toast.error('加载文件失败');
    } finally {
      setLoadingFile(null);
    }
  };

  // 初始加载
  useEffect(() => {
    if (user) {
      loadCloudFiles();
    }
  }, [user]);

  // 获取文件类型图标
  const getFileIcon = (type: string) => {
    switch (type) {
      case 'novel':
        return <BookOpen className="h-4 w-4 text-blue-500" />;
      case 'settings':
        return <Settings className="h-4 w-4 text-gray-500" />;
      case 'outline':
        return <PenTool className="h-4 w-4 text-purple-500" />;
      case 'tags':
        return <Tags className="h-4 w-4 text-green-500" />;
      case 'chapter_outline':
        return <BookOpen className="h-4 w-4 text-orange-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  // 获取文件类型标签
  const getFileTypeLabel = (type: string, subtype?: string) => {
    const baseLabel = {
      novel: '小说',
      settings: '设置',
      outline: '大纲',
      tags: '标签',
      chapter_outline: '章纲'
    }[type] || '未知';

    const subtypeLabel = subtype ? ` - ${subtype}` : '';
    
    return <Badge variant="outline" className="text-xs">{baseLabel}{subtypeLabel}</Badge>;
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  // 按类型分组文件
  const groupedFiles = files.reduce((acc, file) => {
    if (!acc[file.type]) {
      acc[file.type] = [];
    }
    acc[file.type].push(file);
    return acc;
  }, {} as Record<string, CloudFile[]>);

  if (!user) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            <Cloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>请先登录以查看云端文件</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Cloud className="h-5 w-5" />
              统一云端文件管理
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadCloudFiles}
              disabled={loading}
              className="gap-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">全部 ({files.length})</TabsTrigger>
              <TabsTrigger value="novel">小说 ({groupedFiles.novel?.length || 0})</TabsTrigger>
              <TabsTrigger value="settings">设置 ({groupedFiles.settings?.length || 0})</TabsTrigger>
              <TabsTrigger value="outline">大纲 ({groupedFiles.outline?.length || 0})</TabsTrigger>
              <TabsTrigger value="chapter_outline">章纲 ({groupedFiles.chapter_outline?.length || 0})</TabsTrigger>
              <TabsTrigger value="tags">标签 ({groupedFiles.tags?.length || 0})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all">
              <ScrollArea className="h-[400px]">
                {files.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Cloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>暂无云端文件</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {getFileIcon(file.type)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium truncate" title={file.name}>
                                {file.name}
                              </span>
                              {getFileTypeLabel(file.type, file.subtype)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              <span>大小: {formatFileSize(file.size)}</span>
                              <span className="mx-2">•</span>
                              <span>更新: {formatDate(file.updatedAt)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => loadFileToLibrary(file)}
                            disabled={loadingFile === file.id}
                            className="gap-2"
                          >
                            {loadingFile === file.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" />
                            )}
                            加载
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteCloudFile(file)}
                            disabled={deleting === file.id}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            {deleting === file.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
            
            {(['novel', 'settings', 'outline', 'chapter_outline', 'tags'] as const).map((fileType) => (
              <TabsContent key={fileType} value={fileType}>
                <ScrollArea className="h-[400px]">
                  {!groupedFiles[fileType] || groupedFiles[fileType].length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Cloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>暂无此类型的云端文件</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {groupedFiles[fileType].map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {getFileIcon(file.type)}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium truncate" title={file.name}>
                                  {file.name}
                                </span>
                                {getFileTypeLabel(file.type, file.subtype)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                <span>大小: {formatFileSize(file.size)}</span>
                                <span className="mx-2">•</span>
                                <span>更新: {formatDate(file.updatedAt)}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => loadFileToLibrary(file)}
                              disabled={loadingFile === file.id}
                              className="gap-2"
                            >
                              {loadingFile === file.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                              加载
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteCloudFile(file)}
                              disabled={deleting === file.id}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              {deleting === file.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
          
          {files.length > 0 && (
            <div className="mt-4 pt-4 border-t text-sm text-muted-foreground text-center">
              总计 {files.length} 个云端文件
            </div>
          )}
        </CardContent>
      </Card>

      <OverwriteConfirmDialog
        isOpen={overwriteDialog.isOpen}
        fileName={overwriteDialog.fileName}
        fileType={overwriteDialog.fileType}
        onConfirm={handleOverwriteConfirm}
        onCancel={handleOverwriteCancel}
      />
    </>
  );
};

export default UnifiedCloudManager;
