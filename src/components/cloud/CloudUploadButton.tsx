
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

  // 超级严格的大纲数据检测函数
  const hasOutlineData = (obj: any): boolean => {
    if (!obj || typeof obj !== 'object') return false;
    
    // 检查直接属性
    const outlineProps = [
      'rules', 'isGeneratedOutline', 'outlineContent', 'rule_name',
      'parameters', 'explanation', 'purpose', 'chapter_cycle',
      'placement', 'reader_attraction', 'novel_types'
    ];
    
    if (outlineProps.some(prop => obj.hasOwnProperty(prop))) {
      return true;
    }
    
    // 递归检查嵌套对象
    if (obj.novel && hasOutlineData(obj.novel)) return true;
    if (obj.content && hasOutlineData(obj.content)) return true;
    
    // 检查数组
    if (Array.isArray(obj.novels)) {
      return obj.novels.some((item: any) => hasOutlineData(item));
    }
    
    if (Array.isArray(obj)) {
      return obj.some(item => hasOutlineData(item));
    }
    
    return false;
  };

  const handleUpload = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!data) {
      toast.error('没有可上传的数据');
      return;
    }

    // 如果是小说类型，绝对禁止包含大纲数据
    if (fileType === 'novel') {
      if (hasOutlineData(data)) {
        console.error('尝试上传包含大纲数据的文件作为小说:', fileName);
        toast.error('检测到大纲数据，绝对禁止作为小说上传');
        return;
      }
      
      // 额外检查文件名
      const lowerFileName = fileName.toLowerCase();
      if (lowerFileName.includes('大纲') || 
          lowerFileName.includes('outline') || 
          lowerFileName.includes('规则') || 
          lowerFileName.includes('rule')) {
        toast.error('文件名包含大纲关键词，无法作为小说上传');
        return;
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
