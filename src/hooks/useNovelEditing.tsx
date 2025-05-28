
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';

export function useNovelEditing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    novels,
    createNovel,
    selectNovel, 
    deleteNovel,
    clearLocalStorage,
    loadFromSupabase,
    loadFromFileSystem,
    enableFileSystem,
    exportAllNovels,
    importNovels,
    isFileSystemEnabled
  } = useNovel();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  
  const handleNovelClick = (novelId: string) => {
    console.info('选中小说:', novelId);
    selectNovel(novelId);
    navigate(`/novel-editor/detail/${novelId}`);
  };

  const handleCreateNovel = async (title: string, description: string) => {
    if (!title.trim()) {
      toast.error('请输入小说标题');
      return;
    }

    try {
      const newNovel = await createNovel(title, description);
      console.info('创建小说成功:', { id: newNovel.id, title: newNovel.title });
      toast.success('小说创建成功');
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
    }
  };

  const handleLoadFromSupabase = async () => {
    setIsLoading(true);
    try {
      console.info('开始从云端加载数据');
      await loadFromSupabase();
      console.info('从云端加载数据完成');
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadFromFileSystem = async () => {
    setIsLoading(true);
    try {
      await loadFromFileSystem();
    } catch (error) {
      console.error('从文件系统加载失败:', error);
      toast.error('从文件系统加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnableFileSystem = async () => {
    setIsLoading(true);
    try {
      await enableFileSystem();
    } catch (error) {
      console.error('启用文件系统失败:', error);
      toast.error('启用文件系统失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportNovels = async () => {
    setIsLoading(true);
    try {
      await exportAllNovels();
    } catch (error) {
      console.error('导出小说失败:', error);
      toast.error('导出小说失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportNovels = async () => {
    setIsLoading(true);
    try {
      await importNovels();
    } catch (error) {
      console.error('导入小说失败:', error);
      toast.error('导入小说失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearLocalStorage = () => {
    console.info('开始清除本地数据');
    if (clearLocalStorage()) {
      console.info('本地数据清除成功');
      toast.success('本地数据已清除');
      setIsResetDialogOpen(false);
      
      // 清除后立即从云端重新加载
      if (user) {
        console.info('用户已登录，清除后自动从云端重新加载');
        handleLoadFromSupabase();
      } else if (isFileSystemEnabled) {
        console.info('文件系统已启用，清除后自动从文件系统重新加载');
        handleLoadFromFileSystem();
      }
    } else {
      console.error('清除本地数据失败');
      toast.error('清除本地数据失败');
    }
  };
  
  const handleDeleteNovel = async (novelId: string) => {
    try {
      await deleteNovel(novelId);
      toast.success('小说已删除');
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };
  
  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  // 修复数据恢复功能 - 直接通过localStorage实现
  const handleRestoreFromBackup = () => {
    try {
      // 尝试从最终备份恢复
      const finalBackup = localStorage.getItem('novels_final_backup');
      if (finalBackup) {
        const backupNovels = JSON.parse(finalBackup);
        const backupTime = localStorage.getItem('novels_final_backup_timestamp');
        
        if (Array.isArray(backupNovels) && backupNovels.length > 0) {
          localStorage.setItem('novels', finalBackup);
          toast.success(`已从最终备份恢复 ${backupNovels.length} 本小说 (备份时间: ${backupTime})`);
          // 刷新页面来重新加载数据
          window.location.reload();
          return true;
        }
      }

      // 尝试从合并前备份恢复
      const premergeBackup = localStorage.getItem('novels_premerge_backup');
      if (premergeBackup) {
        const backupNovels = JSON.parse(premergeBackup);
        const backupTime = localStorage.getItem('novels_premerge_backup_timestamp');
        
        if (Array.isArray(backupNovels) && backupNovels.length > 0) {
          localStorage.setItem('novels', premergeBackup);
          toast.success(`已从合并前备份恢复 ${backupNovels.length} 本小说 (备份时间: ${backupTime})`);
          // 刷新页面来重新加载数据
          window.location.reload();
          return true;
        }
      }

      // 尝试从常规备份恢复
      const backup = localStorage.getItem('novels_backup');
      if (backup) {
        const backupNovels = JSON.parse(backup);
        const backupTime = localStorage.getItem('novels_backup_timestamp');
        
        if (Array.isArray(backupNovels) && backupNovels.length > 0) {
          localStorage.setItem('novels', backup);
          toast.success(`已从备份恢复 ${backupNovels.length} 本小说 (备份时间: ${backupTime})`);
          // 刷新页面来重新加载数据
          window.location.reload();
          return true;
        }
      }

      toast.error('没有找到可用的备份数据');
      return false;
    } catch (error) {
      console.error('数据恢复失败:', error);
      toast.error('数据恢复失败');
      return false;
    }
  };

  return {
    novels,
    searchQuery,
    setSearchQuery,
    isCreateDialogOpen,
    setIsCreateDialogOpen,
    isLoading,
    isResetDialogOpen,
    setIsResetDialogOpen,
    isFileSystemEnabled,
    handleNovelClick,
    handleCreateNovel,
    handleLoadFromSupabase,
    handleLoadFromFileSystem,
    handleEnableFileSystem,
    handleExportNovels,
    handleImportNovels,
    handleClearLocalStorage,
    handleDeleteNovel,
    handleLogin,
    handleBackToDashboard,
    handleRestoreFromBackup
  };
}
