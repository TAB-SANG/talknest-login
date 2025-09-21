import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface StorageInfo {
  used: number;
  quota: number;
}

export const useStorageQuota = () => {
  const { user } = useAuth();
  const [storageInfo, setStorageInfo] = useState<StorageInfo>({ used: 0, quota: 1048576 });
  const [loading, setLoading] = useState(false);

  // 加载存储信息
  const loadStorageInfo = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('storage_used, storage_quota')
        .eq('id', user.id)
        .maybeSingle();
        
      if (error) {
        console.error('加载存储信息失败:', error);
        return;
      }
      
      if (data) {
        setStorageInfo({
          used: data.storage_used || 0,
          quota: data.storage_quota || 1048576
        });
      }
    } catch (error) {
      console.error('加载存储信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 检查存储空间是否充足
  const checkStorageSpace = (requiredSize: number): boolean => {
    return storageInfo.used + requiredSize <= storageInfo.quota;
  };

  // 获取存储使用率
  const getStoragePercentage = (): number => {
    return (storageInfo.used / storageInfo.quota) * 100;
  };

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 显示存储空间不足警告
  const showStorageWarning = () => {
    if (getStoragePercentage() > 90) {
      toast.warning('存储空间不足，请删除一些文件或升级配额');
    }
  };

  // 初始化加载
  useEffect(() => {
    if (user) {
      loadStorageInfo();
    }
  }, [user]);

  return {
    storageInfo,
    loading,
    loadStorageInfo,
    checkStorageSpace,
    getStoragePercentage,
    formatFileSize,
    showStorageWarning
  };
};