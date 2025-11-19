
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Cloud, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { DuplicateNameDialog } from './DuplicateNameDialog';
import { generateCopyName } from '@/utils/fileNameUtils';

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
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [duplicateFileName, setDuplicateFileName] = useState('');
  const [pendingUploadData, setPendingUploadData] = useState<any>(null);

  // 检查云端是否存在同名文件
  const checkDuplicateFile = async (name: string, type: string, subtype?: string) => {
    if (!user) return false;

    try {
      const { data: existingFiles, error } = await supabase
        .from('cloud_files')
        .select('id, name')
        .eq('user_id', user.id)
        .eq('type', type)
        .eq('subtype', subtype || 'default')
        .eq('name', name);

      if (error) throw error;

      return existingFiles && existingFiles.length > 0;
    } catch (error) {
      console.error('检查重复文件失败:', error);
      return false;
    }
  };

  // 执行上传操作
  const performUpload = async (uploadFileName: string, uploadData: any) => {
    try {
      setUploading(true);
      
      console.log('开始上传文件到云端:', {
        fileName: uploadFileName,
        fileType,
        fileSubtype,
        dataKeys: Object.keys(uploadData)
      });

      const fileSize = JSON.stringify(uploadData).length;
      
      // 检查存储空间是否充足
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('storage_used, storage_quota')
        .eq('id', user.id)
        .single();
      
      if (profileError) {
        console.error('获取存储配额失败:', profileError);
        toast.error('获取存储配额失败');
        return;
      }
      
      const storageUsed = profile.storage_used || 0;
      const storageQuota = profile.storage_quota || 1048576; // 默认1MB
      
      if (storageUsed + fileSize > storageQuota) {
        const usedMB = (storageUsed / 1048576).toFixed(2);
        const quotaMB = (storageQuota / 1048576).toFixed(2);
        toast.error(`存储空间不足！已用 ${usedMB}MB / ${quotaMB}MB，请升级会员或删除部分文件`);
        return;
      }

      // 直接使用 Supabase 客户端上传到 cloud_files 表
      const { data: uploadResult, error } = await supabase
        .from('cloud_files')
        .insert({
          user_id: user.id,
          name: uploadFileName,
          type: fileType,
          subtype: fileSubtype || 'default',
          content: uploadData,
          size: fileSize
        })
        .select()
        .single();

      if (error) {
        console.error('上传失败:', error);
        throw error;
      }

      // 更新存储使用量
      await supabase
        .from('profiles')
        .update({
          storage_used: storageUsed + fileSize,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      console.log('上传成功:', uploadResult);
      toast.success(`"${uploadFileName}" 已上传到云端`);
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('上传失败:', error);
      toast.error(`上传失败: ${error.message}`);
    } finally {
      setUploading(false);
      setPendingUploadData(null);
    }
  };

  // 覆盖同名文件
  const handleOverwrite = async () => {
    if (!user || !pendingUploadData) return;

    try {
      setUploading(true);

      // 删除旧文件
      const { error: deleteError } = await supabase
        .from('cloud_files')
        .delete()
        .eq('user_id', user.id)
        .eq('type', fileType)
        .eq('subtype', fileSubtype || 'default')
        .eq('name', duplicateFileName);

      if (deleteError) throw deleteError;

      // 上传新文件
      await performUpload(duplicateFileName, pendingUploadData);
    } catch (error: any) {
      console.error('覆盖文件失败:', error);
      toast.error(`覆盖文件失败: ${error.message}`);
      setUploading(false);
      setPendingUploadData(null);
    }
  };

  // 生成副本
  const handleCreateCopy = async () => {
    if (!user || !pendingUploadData) return;

    try {
      // 获取所有同类型同位置的文件名
      const { data: existingFiles, error } = await supabase
        .from('cloud_files')
        .select('name')
        .eq('user_id', user.id)
        .eq('type', fileType)
        .eq('subtype', fileSubtype || 'default');

      if (error) throw error;

      const existingNames = existingFiles ? existingFiles.map(f => f.name) : [];
      const copyName = generateCopyName(duplicateFileName, existingNames);

      // 上传副本
      await performUpload(copyName, pendingUploadData);
    } catch (error: any) {
      console.error('生成副本失败:', error);
      toast.error(`生成副本失败: ${error.message}`);
      setUploading(false);
      setPendingUploadData(null);
    }
  };

  // 取消上传
  const handleCancel = () => {
    setPendingUploadData(null);
    setDuplicateFileName('');
    setShowDuplicateDialog(false);
    toast.info('已取消上传');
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

    try {
      // 检查是否存在同名文件
      const isDuplicate = await checkDuplicateFile(fileName, fileType, fileSubtype);

      if (isDuplicate) {
        // 显示重复文件对话框
        setDuplicateFileName(fileName);
        setPendingUploadData(data);
        setShowDuplicateDialog(true);
      } else {
        // 直接上传
        await performUpload(fileName, data);
      }
    } catch (error: any) {
      console.error('上传操作失败:', error);
      toast.error(`上传操作失败: ${error.message}`);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleUpload}
        disabled={uploading || !data}
        className={className}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Cloud className="h-4 w-4" />
        )}
        {children}
      </Button>

      <DuplicateNameDialog
        open={showDuplicateDialog}
        onOpenChange={setShowDuplicateDialog}
        fileName={duplicateFileName}
        onOverwrite={handleOverwrite}
        onCreateCopy={handleCreateCopy}
        onCancel={handleCancel}
      />
    </>
  );
};

export default CloudUploadButton;
