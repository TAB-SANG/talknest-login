import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';
import { Novel } from '@/types/novel';

export function useNovelEditing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    novels,
    createNovel,
    selectNovel, 
    deleteNovel,
    updateNovelTitle,
    mergeNovels
  } = useNovel();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleNovelClick = (novel: Novel) => {
    console.info('选中小说:', novel.id, '导航到详情页面');
    selectNovel(novel.id);
    navigate(`/novel/${novel.id}`); // 修复路由路径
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

  const handleImportFromCloud = async (cloudNovels: Novel[]) => {
    try {
      setIsLoading(true);
      
      // 合并云端小说到本地
      if (mergeNovels && typeof mergeNovels === 'function') {
        const mergedNovels = mergeNovels(cloudNovels);
        console.log('合并后的小说数量:', mergedNovels.length);
        toast.success(`成功导入 ${cloudNovels.length} 本小说`);
      } else {
        console.log('合并函数不可用');
        toast.error('导入功能不可用');
      }
    } catch (error) {
      console.error('导入云端小说失败:', error);
      toast.error('导入云端小说失败');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    novels,
    searchQuery,
    setSearchQuery,
    isCreateDialogOpen,
    setIsCreateDialogOpen,
    isLoading,
    handleNovelClick,
    handleCreateNovel,
    handleDeleteNovel,
    handleLogin,
    handleBackToDashboard,
    updateNovelTitle,
    handleImportFromCloud
  };
}
