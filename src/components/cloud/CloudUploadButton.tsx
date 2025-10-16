
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Cloud, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface CloudUploadButtonProps {
  data: any;
  fileName: string;
  fileType: 'novel' | 'settings' | 'outline' | 'tags' | 'chapter_outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';
  fileSubtype?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  onSuccess?: () => void;
  children?: React.ReactNode;
}

const CloudUploadButton: React.FC<CloudUploadButtonProps> = ({
  data,
  fileName,
  fileType,
  fileSubtype,
  variant = 'outline',
  size = 'sm',
  className = '',
  onSuccess,
  children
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
      
      console.log('开始上传文件到云端:', {
        fileName,
        fileType,
        fileSubtype,
        dataKeys: Object.keys(data)
      });

      // 直接使用 Supabase 客户端上传到 cloud_files 表
      const { data: uploadData, error } = await supabase
        .from('cloud_files')
        .insert({
          user_id: user.id,
          name: fileName,
          type: fileType,
          subtype: fileSubtype || 'default',
          content: data,
          size: JSON.stringify(data).length
        })
        .select()
        .single();

      if (error) {
        console.error('上传失败:', error);
        throw error;
      }

      console.log('上传成功:', uploadData);
      toast.success(`"${fileName}" 已上传到云端`);
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('上传失败:', error);
      toast.error(`上传失败: ${error.message}`);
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
      {children || '上传到云端'}
    </Button>
  );
};

export default CloudUploadButton;
