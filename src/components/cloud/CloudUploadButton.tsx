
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

    try {
      setUploading(true);
      
      const cloudService = new UnifiedCloudService(user.id);
      const fileSize = JSON.stringify(data).length;
      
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
