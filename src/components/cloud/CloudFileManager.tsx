import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Cloud, 
  Trash2, 
  FileText, 
  Settings, 
  RefreshCw,
  Loader2,
  Download,
  BookOpen
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface CloudFile {
  id: string;
  name: string;
  type: 'outline' | 'novel' | 'settings' | 'tags';
  subtype?: string;
  size: number;
  created_at: string;
  updated_at: string;
  content?: any;
}

interface CloudFileManagerProps {
  onUpdate?: () => void;
}

const CloudFileManager: React.FC<CloudFileManagerProps> = ({ onUpdate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState<string | null>(null);

  // 加载云端文件
  const loadCloudFiles = async () => {
    if (!user) {
      console.log('用户未登录，无法加载云端文件');
      return;
    }

    try {
      setLoading(true);
      console.log('开始加载云端文件...');
      
      const { data: cloudFiles, error } = await supabase
        .from('cloud_files')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('加载云端文件失败:', error);
        throw error;
      }

      // 类型转换和验证
      const validFiles: CloudFile[] = (cloudFiles || [])
        .filter(file => ['novel', 'outline', 'settings', 'tags'].includes(file.type))
        .map(file => ({
          id: file.id,
          name: file.name,
          type: file.type as 'outline' | 'novel' | 'settings' | 'tags',
          subtype: file.subtype || undefined,
          size: file.size,
          created_at: file.created_at,
          updated_at: file.updated_at,
          content: file.content
        }));

      console.log('成功加载云端文件:', validFiles.length, '个文件');
      setFiles(validFiles);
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
      
      const { error } = await supabase
        .from('cloud_files')
        .delete()
        .eq('id', file.id)
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      toast.success(`文件 "${file.name}" 已删除`);
      
      // 重新加载文件列表
      await loadCloudFiles();
      
      // 通知外部组件更新
      if (onUpdate) {
        onUpdate();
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
    if (!file.content) {
      toast.error('文件内容为空');
      return;
    }

    try {
      setLoadingFile(file.id);
      console.log('加载文件到本地:', file.name, file.type);

      // 根据文件类型导航到对应的库并加载数据
      switch (file.type) {
        case 'novel':
          console.log('准备加载小说文件:', file.content);
          // 导航到小说库并传递云端文件数据
          navigate('/novel-editor', { 
            state: { 
              cloudFile: file,
              loadAction: 'load_novel'
            } 
          });
          toast.success(`小说文件 "${file.name}" 已准备加载`);
          break;
        
        case 'outline':
          // 保存到本地存储供大纲库使用
          const rulesData = Array.isArray(file.content?.rules) ? file.content.rules : [];
          localStorage.setItem(`cloudFile_${file.id}`, JSON.stringify({
            name: file.name,
            rules: rulesData,
            type: file.type,
            subtype: file.subtype
          }));
          navigate('/outline-library', { state: { loadCloudFile: file.id } });
          toast.success(`大纲文件 "${file.name}" 已准备加载`);
          break;
        
        case 'settings':
          // 保存到本地存储供设置页面使用
          localStorage.setItem(`cloudFile_${file.id}`, JSON.stringify({
            name: file.name,
            content: file.content,
            type: file.type
          }));
          navigate('/settings', { state: { loadCloudFile: file.id } });
          toast.success(`设置文件 "${file.name}" 已准备加载`);
          break;
        
        case 'tags':
          // 保存到本地存储供标签库使用
          localStorage.setItem(`cloudFile_${file.id}`, JSON.stringify({
            name: file.name,
            content: file.content,
            type: file.type
          }));
          navigate('/tag-dimensions', { state: { loadCloudFile: file.id } });
          toast.success(`标签文件 "${file.name}" 已准备加载`);
          break;
        
        default:
          toast.error('不支持的文件类型');
      }
    } catch (error) {
      console.error('加载文件失败:', error);
      toast.error('加载文件失败');
    } finally {
      setLoadingFile(null);
    }
  };

  // 手动加载云端文件
  const handleManualLoad = () => {
    if (user) {
      loadCloudFiles();
    } else {
      toast.error('请先登录');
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
        return <BookOpen className="h-4 w-4 text-green-500" />;
      case 'outline':
        return <FileText className="h-4 w-4 text-blue-500" />;
      case 'settings':
        return <Settings className="h-4 w-4 text-purple-500" />;
      case 'tags':
        return <FileText className="h-4 w-4 text-orange-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  // 获取文件类型标签
  const getFileTypeLabel = (type: string, subtype?: string) => {
    const getVariant = (type: string) => {
      switch (type) {
        case 'novel': return 'default';
        case 'outline': return 'secondary';
        case 'settings': return 'outline';
        case 'tags': return 'destructive';
        default: return 'outline';
      }
    };

    const getLabel = (type: string, subtype?: string) => {
      switch (type) {
        case 'novel':
          return subtype === 'complete' ? '完整小说库' : 
                 subtype === 'single' ? '单个小说' : 
                 subtype === 'selected' ? '选中小说' : '小说文件';
        case 'outline':
          return subtype === 'generated' ? '生成大纲' : 
                 subtype === 'rules' ? '规则文件' : '大纲文件';
        case 'settings':
          return '设置文件';
        case 'tags':
          return '标签文件';
        default:
          return '未知类型';
      }
    };

    return (
      <Badge variant={getVariant(type)} className="text-xs">
        {getLabel(type, subtype)}
      </Badge>
    );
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            云端文件管理
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleManualLoad}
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
        <ScrollArea className="h-[400px]">
          {files.length === 0 && !loading ? (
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
                        <span>更新: {formatDate(file.updated_at)}</span>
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
        
        {files.length > 0 && (
          <div className="mt-4 pt-4 border-t text-sm text-muted-foreground text-center">
            总计 {files.length} 个云端文件
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CloudFileManager;
