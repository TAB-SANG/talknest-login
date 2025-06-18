
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Cloud, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { UnifiedCloudService } from '@/services/UnifiedCloudService';
import { useAuth } from '@/hooks/useAuth';

interface CloudUploadButtonProps {
  data: any;
  fileName: string;
  fileType: 'novel' | 'settings' | 'outline' | 'tags';
  fileSubtype?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
  onSuccess?: () => void;
}

const CloudUploadButton: React.FC<CloudUploadButtonProps> = ({
  data,
  fileName,
  fileType,
  fileSubtype,
  variant = 'outline',
  size = 'sm',
  className = '',
  onSuccess
}) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!data) {
      toast.error('没有可上传的数据');
      return;
    }

    // 检查数据类型，如果是小说类型，确保数据结构正确
    if (fileType === 'novel' && data) {
      // 检查是否包含大纲相关的错误数据
      const hasOutlineMarkers = data.rules || 
                               data.isGeneratedOutline || 
                               data.outlineContent ||
                               data.rule_name ||
                               data.parameters;
      
      if (hasOutlineMarkers) {
        toast.error('检测到大纲数据，无法作为小说上传');
        return;
      }
      
      // 如果是单个小说，检查小说对象本身
      if (data.novel) {
        const novelHasOutlineMarkers = data.novel.rules || 
                                     data.novel.isGeneratedOutline || 
                                     data.novel.outlineContent ||
                                     data.novel.rule_name ||
                                     data.novel.parameters;
        if (novelHasOutlineMarkers) {
          toast.error('检测到大纲数据，无法作为小说上传');
          return;
        }
      }
      
      // 如果是小说数组，检查每个小说
      if (data.novels && Array.isArray(data.novels)) {
        const hasOutlineData = data.novels.some(novel => 
          novel.rules || 
          novel.isGeneratedOutline || 
          novel.outlineContent ||
          novel.rule_name ||
          novel.parameters
        );
        if (hasOutlineData) {
          toast.error('检测到大纲数据，无法作为小说上传');
          return;
        }
      }
    }

    try {
      setUploading(true);
      
      const cloudService = new UnifiedCloudService(user.id);
      const fileSize = JSON.stringify(data).length;
      
      console.log('上传文件到云端:', {
        fileName,
        fileType,
        fileSubtype,
        fileSize: `${(fileSize / 1024).toFixed(2)}KB`
      });
      
      const success = await cloudService.uploadFile({
        name: fileName,
        type: fileType,
        subtype: fileSubtype,
        content: data,
        size: fileSize
      });

      if (success) {
        toast.success(`"${fileName}" 已上传到云端`);
        if (onSuccess) {
          onSuccess();
        }
      } else {
        toast.error('上传失败');
      }
    } catch (error) {
      console.error('上传失败:', error);
      toast.error('上传失败');
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleUpload}
      disabled={uploading || !data}
      className={`gap-2 ${className}`}
    >
      {uploading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Cloud className="h-4 w-4" />
      )}
      上传到云端
    </Button>
  );
};

export default CloudUploadButton;
