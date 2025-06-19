import { useState } from 'react';
import { toast } from 'sonner';
import { OutlineFile } from '@/types/outline';
import { CloudOutlineService } from '@/services/CloudOutlineService';
import { useAuth } from '@/hooks/useAuth';

export const useCloudOutline = () => {
  const { user } = useAuth();
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // 上传单个文件到云端 - 只上传，不加载
  const uploadToCloud = async (file: OutlineFile): Promise<boolean> => {
    if (!user) {
      toast.error('请先登录');
      return false;
    }

    try {
      setIsCloudLoading(true);
      console.log('开始上传文件到云端:', file.name);
      
      const cloudService = new CloudOutlineService(user.id);
      const success = await cloudService.saveToCloud(file);
      
      if (success) {
        toast.success(`文件 "${file.name}" 已上传到云端`);
        console.log('文件上传成功:', file.name);
        return true;
      } else {
        toast.error(`上传文件 "${file.name}" 失败`);
        console.error('文件上传失败:', file.name);
        return false;
      }
    } catch (error) {
      console.error('上传到云端异常:', error);
      toast.error('上传失败');
      return false;
    } finally {
      setIsCloudLoading(false);
    }
  };

  // 从云端加载文件
  const loadFromCloud = async (): Promise<OutlineFile[]> => {
    if (!user) {
      console.log('用户未登录，跳过云端加载');
      return [];
    }

    try {
      setIsCloudLoading(true);
      console.log('从云端加载文件');
      
      const cloudService = new CloudOutlineService(user.id);
      const cloudFiles = await cloudService.loadFromCloud();
      
      console.log(`从云端加载了 ${cloudFiles.length} 个文件`);
      if (cloudFiles.length > 0) {
        toast.success(`从云端加载了 ${cloudFiles.length} 个文件`);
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
      console.log('删除云端文件:', fileId);
      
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

  // 智能同步：上传所有本地文件，不自动加载云端文件
  const smartSync = async (localFiles: OutlineFile[]): Promise<boolean> => {
    if (!user) {
      toast.error('请先登录');
      return false;
    }

    try {
      setIsSyncing(true);
      console.log('开始智能同步');
      
      const cloudService = new CloudOutlineService(user.id);
      
      // 先获取云端文件列表
      const cloudFiles = await cloudService.loadFromCloud();
      const cloudFileNames = cloudFiles.map(f => f.name);
      
      // 上传不存在于云端的本地文件
      const filesToUpload = localFiles.filter(localFile => 
        !localFile.isCloudFile && !cloudFileNames.includes(localFile.name)
      );
      
      let uploadSuccess = 0;
      let uploadFailed = 0;
      
      for (const file of filesToUpload) {
        console.log('上传本地文件:', file.name);
        const success = await cloudService.saveToCloud(file);
        if (success) {
          uploadSuccess++;
        } else {
          uploadFailed++;
        }
        // 添加延迟避免频繁请求
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      console.log(`智能同步完成: 上传成功 ${uploadSuccess} 个，失败 ${uploadFailed} 个`);
      
      if (uploadFailed === 0 && uploadSuccess > 0) {
        toast.success(`智能同步完成：成功上传 ${uploadSuccess} 个文件`);
        return true;
      } else if (uploadSuccess > 0) {
        toast.warning(`智能同步完成：成功 ${uploadSuccess} 个，失败 ${uploadFailed} 个`);
        return false;
      } else {
        toast.info('所有文件已是最新状态');
        return true;
      }
    } catch (error) {
      console.error('智能同步失败:', error);
      toast.error('智能同步失败');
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
    smartSync,
    isLoggedIn: !!user
  };
};
