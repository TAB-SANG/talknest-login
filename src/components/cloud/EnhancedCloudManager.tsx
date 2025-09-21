import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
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
  PenTool,
  Upload,
  HardDrive,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';
import { UnifiedCloudService, CloudFile } from '@/services/UnifiedCloudService';
import OverwriteConfirmDialog from '@/components/cloud/OverwriteConfirmDialog';

interface StorageInfo {
  used: number;
  quota: number;
}

const EnhancedCloudManager: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [autoSyncing, setAutoSyncing] = useState(false);
  const [storageInfo, setStorageInfo] = useState<StorageInfo>({ used: 0, quota: 1048576 });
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

  // 加载存储信息
  const loadStorageInfo = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('storage_used, storage_quota')
        .eq('id', user.id)
        .single();
        
      if (error) throw error;
      
      setStorageInfo({
        used: data?.storage_used || 0,
        quota: data?.storage_quota || 1048576
      });
    } catch (error) {
      console.error('加载存储信息失败:', error);
    }
  };

  // 加载云端文件
  const loadCloudFiles = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const cloudService = new UnifiedCloudService(user.id);
      const cloudFiles = await cloudService.loadAllFiles();
      setFiles(cloudFiles);
      await loadStorageInfo(); // 同时更新存储信息
    } catch (error) {
      console.error('加载云端文件失败:', error);
      toast.error('加载云端文件失败');
    } finally {
      setLoading(false);
    }
  };

  // 自动同步本地文件到云端
  const autoSyncToCloud = async () => {
    if (!user) return;
    
    setAutoSyncing(true);
    try {
      const cloudService = new UnifiedCloudService(user.id);
      let uploadedCount = 0;
      const errors: string[] = [];

      // 获取本地数据
      const localData = {
        novels: JSON.parse(localStorage.getItem('novels') || '[]'),
        settings: JSON.parse(localStorage.getItem('aiSettings') || '{}'),
        outlineRules: JSON.parse(localStorage.getItem('outlineRules') || '[]'),
        chapterOutlines: JSON.parse(localStorage.getItem('chapterOutlineFiles') || '[]'),
        tagDimensions: JSON.parse(localStorage.getItem('tagDimensionsFiles') || '[]')
      };

      // 检查存储空间
      const estimatedSize = JSON.stringify(localData).length;
      if (storageInfo.used + estimatedSize > storageInfo.quota) {
        toast.error('存储空间不足，无法同步所有文件');
        return;
      }

      // 同步小说数据
      if (localData.novels.length > 0) {
        try {
          const novelData = {
            novels: localData.novels,
            totalNovels: localData.novels.length,
            totalChapters: localData.novels.reduce((acc: number, novel: any) => acc + (novel.chapters?.length || 0), 0)
          };
          const success = await cloudService.uploadFile({
            name: `小说库备份-${new Date().toLocaleDateString()}`,
            type: 'novel',
            subtype: 'library',
            content: novelData,
            size: JSON.stringify(novelData).length
          });
          if (success) uploadedCount++;
        } catch (error) {
          errors.push('小说数据同步失败');
        }
      }

      // 同步设置数据
      if (Object.keys(localData.settings).length > 0) {
        try {
          const success = await cloudService.uploadFile({
            name: `AI设置备份-${new Date().toLocaleDateString()}`,
            type: 'settings',
            subtype: 'ai_settings',
            content: localData.settings,
            size: JSON.stringify(localData.settings).length
          });
          if (success) uploadedCount++;
        } catch (error) {
          errors.push('设置数据同步失败');
        }
      }

      // 同步大纲规则
      if (localData.outlineRules.length > 0) {
        try {
          const success = await cloudService.uploadFile({
            name: `大纲规则备份-${new Date().toLocaleDateString()}`,
            type: 'outline',
            subtype: 'rules',
            content: { rules: localData.outlineRules },
            size: JSON.stringify(localData.outlineRules).length
          });
          if (success) uploadedCount++;
        } catch (error) {
          errors.push('大纲规则同步失败');
        }
      }

      // 同步章纲文件
      if (localData.chapterOutlines.length > 0) {
        try {
          const success = await cloudService.uploadFile({
            name: `章纲文件备份-${new Date().toLocaleDateString()}`,
            type: 'chapter_outline',
            content: { files: localData.chapterOutlines },
            size: JSON.stringify(localData.chapterOutlines).length
          });
          if (success) uploadedCount++;
        } catch (error) {
          errors.push('章纲文件同步失败');
        }
      }

      // 同步标签维度
      if (localData.tagDimensions.length > 0) {
        try {
          const success = await cloudService.uploadFile({
            name: `标签维度备份-${new Date().toLocaleDateString()}`,
            type: 'tags',
            content: { files: localData.tagDimensions },
            size: JSON.stringify(localData.tagDimensions).length
          });
          if (success) uploadedCount++;
        } catch (error) {
          errors.push('标签维度同步失败');
        }
      }

      // 显示结果
      if (uploadedCount > 0) {
        toast.success(`成功同步 ${uploadedCount} 个文件到云端`);
        await loadCloudFiles();
      } else if (errors.length > 0) {
        toast.error(`同步失败: ${errors.join(', ')}`);
      } else {
        toast.info('没有新的文件需要同步');
      }
    } catch (error) {
      console.error('自动同步失败:', error);
      toast.error('自动同步失败');
    } finally {
      setAutoSyncing(false);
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

  // 加载文件到对应的库
  const loadFileToLibrary = async (file: CloudFile) => {
    try {
      setLoadingFile(file.id);
      
      // 直接导航，让目标页面处理重复检查逻辑
      const navigateToTarget = () => {
        switch (file.type) {
          case 'novel':
            navigate('/novel-editor', { 
              state: { 
                cloudFile: file,
                loadAction: 'load_novel'
              } 
            });
            break;
          
          case 'settings':
            navigate('/settings', { 
              state: { 
                cloudFile: file,
                loadAction: 'loadCloudFile'
              } 
            });
            break;
          
          case 'outline':
            if (file.subtype === 'rules') {
              navigate('/outline-library', { 
                state: { 
                  cloudFile: file,
                  loadAction: 'loadCloudRules',
                  rules: file.content.rules || [],
                  fileName: file.content.fileName || file.name
                } 
              });
            } else if (file.subtype === 'generated') {
              navigate('/outline-library', { 
                state: { 
                  cloudFile: file,
                  loadAction: 'loadCloudOutline',
                  outlineContent: file.content.outline || '',
                  fileName: file.content.fileName || file.name
                } 
              });
            } else {
              navigate('/outline-library', { 
                state: { 
                  cloudFile: file,
                  loadAction: 'loadCloudFile'
                } 
              });
            }
            break;
          
          case 'chapter_outline':
            navigate('/outline-library', { 
              state: { 
                cloudFile: file,
                loadAction: 'loadCloudChapterOutline'
              } 
            });
            break;
          
          case 'tags':
            navigate('/knowledge-base', { 
              state: { 
                cloudFile: file,
                loadAction: 'loadCloudFile'
              } 
            });
            break;
          
          default:
            toast.error('不支持的文件类型');
        }
      };

      navigateToTarget();
      
    } catch (error) {
      console.error('加载文件失败:', error);
      toast.error('加载文件失败');
    } finally {
      setLoadingFile(null);
    }
  };

  // 批量删除文件
  const batchDeleteFiles = async (fileIds: string[]) => {
    if (!user || fileIds.length === 0) return;

    try {
      setLoading(true);
      const cloudService = new UnifiedCloudService(user.id);
      let deletedCount = 0;

      for (const fileId of fileIds) {
        const success = await cloudService.deleteFile(fileId);
        if (success) deletedCount++;
      }

      if (deletedCount > 0) {
        toast.success(`成功删除 ${deletedCount} 个文件`);
        await loadCloudFiles();
      }
    } catch (error) {
      console.error('批量删除失败:', error);
      toast.error('批量删除失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化加载
  useEffect(() => {
    if (user) {
      loadCloudFiles();
      loadStorageInfo();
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

  // 获取存储使用率
  const getStoragePercentage = (): number => {
    return (storageInfo.used / storageInfo.quota) * 100;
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
              增强云端文件管理
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={autoSyncToCloud}
                disabled={autoSyncing || !user}
                className="gap-2"
              >
                {autoSyncing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                自动同步
              </Button>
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
          </div>
          
          {/* 存储空间显示 */}
          <div className="space-y-3">
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  <span>存储空间使用情况</span>
                </div>
                <span className="text-muted-foreground">
                  {formatFileSize(storageInfo.used)} / {formatFileSize(storageInfo.quota)}
                </span>
              </div>
              <Progress 
                value={getStoragePercentage()} 
                className={`h-2 ${getStoragePercentage() > 90 ? 'bg-red-100' : 'bg-gray-100'}`}
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{getStoragePercentage().toFixed(1)}% 已使用</span>
                {getStoragePercentage() > 90 && (
                  <div className="flex items-center gap-1 text-red-600">
                    <AlertCircle className="w-3 h-3" />
                    <span>空间不足</span>
                  </div>
                )}
              </div>
            </div>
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
                    <Button 
                      variant="outline" 
                      className="mt-4" 
                      onClick={autoSyncToCloud}
                      disabled={autoSyncing}
                    >
                      {autoSyncing ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4 mr-2" />
                      )}
                      同步本地文件
                    </Button>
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
        </CardContent>
      </Card>

      <OverwriteConfirmDialog
        isOpen={overwriteDialog.isOpen}
        fileName={overwriteDialog.fileName}
        fileType={overwriteDialog.fileType}
        onConfirm={() => {
          if (overwriteDialog.pendingAction) {
            overwriteDialog.pendingAction();
          }
          setOverwriteDialog({
            isOpen: false,
            fileName: '',
            fileType: '',
            pendingAction: null
          });
        }}
        onCancel={() => {
          setOverwriteDialog({
            isOpen: false,
            fileName: '',
            fileType: '',
            pendingAction: null
          });
        }}
      />
    </>
  );
};

export default EnhancedCloudManager;