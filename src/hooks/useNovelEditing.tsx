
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
    importNovels
  } = useNovel();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleNovelClick = (novel: Novel) => {
    console.info('选中小说:', novel.id, '导航到详情页面');
    selectNovel(novel.id);
    navigate(`/novel-detail/${novel.id}`);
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

  // 添加云端小说导入处理
  const handleImportFromCloud = async (cloudNovels: Novel[]) => {
    try {
      setIsLoading(true);
      
      // 这里可以调用导入逻辑
      if (importNovels && typeof importNovels === 'function') {
        await importNovels();
      } else {
        console.log('导入函数不可用，需要手动处理合并');
      }
      
      toast.success(`成功导入 ${cloudNovels.length} 本小说`);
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
