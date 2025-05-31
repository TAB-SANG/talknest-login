
import { useState } from 'react';
import { toast } from 'sonner';
import { OutlineFile } from '@/types/outline';
import { CloudOutlineService } from '@/services/CloudOutlineService';
import { useAuth } from '@/hooks/useAuth';

export const useCloudOutline = () => {
  const { user } = useAuth();
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // 上传单个文件到云端
  const uploadToCloud = async (file: OutlineFile): Promise<boolean> => {
    if (!user) {
      toast.error('请先登录');
      return false;
    }

    try {
      setIsCloudLoading(true);
      const cloudService = new CloudOutlineService(user.id);
      const success = await cloudService.saveToCloud(file);
      
      if (success) {
        toast.success('文件已上传到云端');
        return true;
      } else {
        toast.error('上传到云端失败');
        return false;
      }
    } catch (error) {
      console.error('上传到云端失败:', error);
      toast.error('上传失败');
      return false;
    } finally {
      setIsCloudLoading(false);
    }
  };

  // 从云端加载文件
  const loadFromCloud = async (): Promise<OutlineFile[]> => {
    if (!user) {
      toast.error('请先登录');
      return [];
    }

    try {
      setIsCloudLoading(true);
      const cloudService = new CloudOutlineService(user.id);
      const cloudFiles = await cloudService.loadFromCloud();
      
      if (cloudFiles.length > 0) {
        toast.success(`从云端加载了 ${cloudFiles.length} 个文件`);
      } else {
        toast.info('云端暂无文件');
      }
      
      return cloudFiles;
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
      return [];
    } finally {
      setIsCloudLoading(false);
    }
  };

  // 删除云端文件
  const deleteFromCloud = async (fileId: string): Promise<boolean> => {
    if (!user) {
      toast.error('请先登录');
      return false;
    }

    try {
      const cloudService = new CloudOutlineService(user.id);
      const success = await cloudService.deleteFromCloud(fileId);
      
      if (success) {
        toast.success('云端文件已删除');
        return true;
      } else {
        toast.error('删除云端文件失败');
        return false;
      }
    } catch (error) {
      console.error('删除云端文件失败:', error);
      toast.error('删除失败');
      return false;
    }
  };

  // 批量同步到云端
  const syncAllToCloud = async (localFiles: OutlineFile[]): Promise<boolean> => {
    if (!user) {
      toast.error('请先登录');
      return false;
    }

    try {
      setIsSyncing(true);
      const cloudService = new CloudOutlineService(user.id);
      const { success, failed } = await cloudService.syncAllToCloud(localFiles);
      
      if (failed === 0) {
        toast.success(`成功同步 ${success} 个文件到云端`);
        return true;
      } else {
        toast.warning(`同步完成：成功 ${success} 个，失败 ${failed} 个`);
        return false;
      }
    } catch (error) {
      console.error('批量同步失败:', error);
      toast.error('批量同步失败');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isCloudLoading,
    isSyncing,
    uploadToCloud,
    loadFromCloud,
    deleteFromCloud,
    syncAllToCloud,
    isLoggedIn: !!user
  };
};
