import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { CloudChapterOutlineService } from '@/services/CloudChapterOutlineService';
import { ChapterOutlineFile } from '@/types/outline';
import { toast } from 'sonner';

export const useCloudChapterOutline = () => {
  const { user } = useAuth();
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const isLoggedIn = !!user;

  // 上传到云端
  const uploadToCloud = async (file: ChapterOutlineFile): Promise<boolean> => {
    if (!isLoggedIn) {
      toast.error('请先登录');
      return false;
    }

    setIsCloudLoading(true);
    try {
      const cloudService = new CloudChapterOutlineService(user.id);
      const success = await cloudService.saveToCloud(file);
      
      if (success) {
        toast.success('章纲文件上传到云端成功');
        return true;
      } else {
        toast.error('章纲文件上传到云端失败');
        return false;
      }
    } catch (error) {
      console.error('上传章纲文件到云端失败:', error);
      toast.error('章纲文件上传到云端失败');
      return false;
    } finally {
      setIsCloudLoading(false);
    }
  };

  // 从云端加载
  const loadFromCloud = async (): Promise<ChapterOutlineFile[]> => {
    if (!isLoggedIn) {
      toast.error('请先登录');
      return [];
    }

    setIsCloudLoading(true);
    try {
      const cloudService = new CloudChapterOutlineService(user.id);
      const files = await cloudService.loadFromCloud();
      return files;
    } catch (error) {
      console.error('从云端加载章纲文件失败:', error);
      toast.error('从云端加载章纲文件失败');
      return [];
    } finally {
      setIsCloudLoading(false);
    }
  };

  // 从云端删除
  const deleteFromCloud = async (fileId: string): Promise<boolean> => {
    if (!isLoggedIn) {
      toast.error('请先登录');
      return false;
    }

    try {
      const cloudService = new CloudChapterOutlineService(user.id);
      const success = await cloudService.deleteFromCloud(fileId);
      
      if (success) {
        toast.success('从云端删除章纲文件成功');
        return true;
      } else {
        toast.error('从云端删除章纲文件失败');
        return false;
      }
    } catch (error) {
      console.error('从云端删除章纲文件失败:', error);
      toast.error('从云端删除章纲文件失败');
      return false;
    }
  };

  // 智能同步到云端
  const smartSync = async (localFiles: ChapterOutlineFile[]): Promise<boolean> => {
    if (!isLoggedIn) {
      toast.error('请先登录');
      return false;
    }

    setIsSyncing(true);
    try {
      const cloudService = new CloudChapterOutlineService(user.id);
      
      // 获取云端文件列表
      const cloudFiles = await cloudService.loadFromCloud();
      const cloudFileNames = new Set(cloudFiles.map(f => f.name));
      
      // 过滤出需要上传的本地文件（不在云端的文件）
      const filesToUpload = localFiles.filter(file => 
        !file.isCloudFile && !cloudFileNames.has(file.name)
      );
      
      if (filesToUpload.length === 0) {
        toast.success('所有章纲文件已同步到云端');
        return true;
      }
      
      // 批量上传
      const { success, failed } = await cloudService.syncAllToCloud(filesToUpload);
      
      if (failed === 0) {
        toast.success(`成功同步 ${success} 个章纲文件到云端`);
        return true;
      } else {
        toast.warning(`同步完成：成功 ${success} 个，失败 ${failed} 个`);
        return false;
      }
    } catch (error) {
      console.error('智能同步章纲文件失败:', error);
      toast.error('智能同步章纲文件失败');
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isCloudLoading,
    isSyncing,
    isLoggedIn,
    uploadToCloud,
    loadFromCloud,
    deleteFromCloud,
    smartSync
  };
};