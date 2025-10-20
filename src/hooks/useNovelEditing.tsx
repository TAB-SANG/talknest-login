
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';
import { Novel } from '@/types/novel';

export function useNovelEditing() {
  const navigate = useNavigate();
  const { 
    novels,
    createNovel,
    selectNovel, 
    deleteNovel,
    updateNovelTitle
  } = useNovel();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleNovelClick = (novel: Novel) => {
    console.log('handleNovelClick called with novel:', novel.id, novel.title);
    selectNovel(novel.id);
    navigate(`/novel/${novel.id}`);
  };

  const handleCreateNovel = async (title: string, description: string) => {
    if (!title.trim()) {
      toast.error('请输入小说标题');
      return;
    }

    try {
      setIsLoading(true);
      const newNovel = await createNovel(title, description);
      
      toast.success('小说创建成功');
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDeleteNovel = async (novelId: string) => {
    try {
      setIsLoading(true);
      await deleteNovel(novelId);
      toast.success('小说已删除');
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };
  
  const handleBackToDashboard = () => {
    navigate('/dashboard');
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
    updateNovelTitle
  };
}
