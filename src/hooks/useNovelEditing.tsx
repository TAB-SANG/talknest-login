import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';
import { Novel } from '@/types/novel';
import { supabase } from '@/integrations/supabase/client';

export function useNovelEditing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    novels,
    createNovel,
    selectNovel, 
    deleteNovel,
    updateNovelTitle,
    mergeNovels,
    syncToSupabase,
    loadFromSupabase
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
      
      if (user) {
        try {
          await syncToSupabase(newNovel.id);
          toast.success('小说创建成功并已同步到云端');
        } catch (error) {
          console.error('同步到云端失败:', error);
          toast.success('小说创建成功，但同步到云端失败');
        }
      } else {
        toast.success('小说创建成功');
      }
      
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
      
      if (user) {
        try {
          const { error: chaptersError } = await supabase
            .from('novel_chapters')
            .delete()
            .eq('novel_id', novelId);
          
          if (chaptersError) throw chaptersError;
          
          const { error: novelError } = await supabase
            .from('novels')
            .delete()
            .eq('id', novelId)
            .eq('user_id', user.id);
          
          if (novelError) throw novelError;
          
          toast.success('小说已删除并同步到云端');
        } catch (error) {
          console.error('云端删除失败:', error);
          toast.error('本地删除成功，但云端删除失败');
        }
      } else {
        toast.success('小说已删除');
      }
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

  const handleManualImportFromCloud = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      setIsLoading(true);
      await loadFromSupabase();
      toast.success('从云端加载完成');
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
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
    handleManualImportFromCloud
  };
}
