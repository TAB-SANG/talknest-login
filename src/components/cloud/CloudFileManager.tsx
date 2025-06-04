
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
  Upload
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface CloudFile {
  id: string;
  name: string;
  type: 'outline' | 'rules' | 'novel';
  size: number;
  createdAt: string;
  updatedAt: string;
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
    if (!user) return;

    try {
      setLoading(true);
      
      // 获取小说数据（包含大纲规则和生成的大纲）
      const { data: novels, error } = await supabase
        .from('novels')
        .select('id, title, outline, description, created_at, updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;

      const cloudFiles: CloudFile[] = [];

      // 处理小说文件
      novels?.forEach(novel => {
        // 有大纲规则的文件
        if (novel.outline && Array.isArray(novel.outline) && novel.outline.length > 0) {
          const isGeneratedOutline = novel.description?.includes('生成的大纲') || false;
          
          cloudFiles.push({
            id: `novel-${novel.id}`,
            name: novel.title,
            type: isGeneratedOutline ? 'outline' : 'rules',
            size: JSON.stringify(novel.outline).length,
            createdAt: novel.created_at,
            updatedAt: novel.updated_at,
            content: novel.outline
          });
        }
        
        // 普通小说文件
        if (!novel.outline || novel.outline === null) {
          cloudFiles.push({
            id: `novel-${novel.id}`,
            name: novel.title,
            type: 'novel',
            size: (novel.description?.length || 0),
            createdAt: novel.created_at,
            updatedAt: novel.updated_at,
            content: novel.description
          });
        }
      });

      setFiles(cloudFiles);
      console.log('加载云端文件:', cloudFiles.length, '个');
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
      
      // 提取真实的数据库ID
      const dbId = file.id.replace(/^(novel|outline|rules)-/, '');
      
      const { error } = await supabase
        .from('novels')
        .delete()
        .eq('id', dbId)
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

      // 根据文件类型导航到对应的库并加载数据
      switch (file.type) {
        case 'rules':
        case 'outline':
          // 保存到本地存储供大纲库使用
          const rulesData = Array.isArray(file.content) ? file.content : [];
          localStorage.setItem(`cloudFile_${file.id}`, JSON.stringify({
            name: file.name,
            rules: rulesData,
            type: file.type
          }));
          toast.success(`文件 "${file.name}" 已准备就绪`);
          navigate('/outline-library', { state: { loadCloudFile: file.id } });
          break;
        
        case 'novel':
          // 导航到小说库
          const dbId = file.id.replace(/^novel-/, '');
          navigate(`/novel-editor/detail/${dbId}`);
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

  // 初始加载 - 手动触发
  const handleManualLoad = () => {
    if (user) {
      loadCloudFiles();
    } else {
      toast.error('请先登录');
    }
  };

  // 获取文件类型图标
  const getFileIcon = (type: string) => {
    switch (type) {
      case 'outline':
        return <FileText className="h-4 w-4 text-blue-500" />;
      case 'rules':
        return <Settings className="h-4 w-4 text-purple-500" />;
      case 'novel':
        return <FileText className="h-4 w-4 text-green-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  // 获取文件类型标签
  const getFileTypeLabel = (type: string) => {
    switch (type) {
      case 'outline':
        return <Badge variant="secondary" className="text-xs">生成大纲</Badge>;
      case 'rules':
        return <Badge variant="default" className="text-xs">规则文件</Badge>;
      case 'novel':
        return <Badge variant="outline" className="text-xs">小说文件</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知类型</Badge>;
    }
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
            加载云端文件
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          {files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Cloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>暂无云端文件，点击"加载云端文件"按钮获取</p>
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
                        {getFileTypeLabel(file.type)}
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
