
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
    console.info('选中小说:', novel.id, '导航到详情页面');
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
      console.info('创建小说成功:', { id: newNovel.id, title: newNovel.title });
      
      // 如果用户已登录，手动同步到云端（不自动重新加载）
      if (user) {
        try {
          console.log('手动同步新小说到云端...');
          await syncToSupabase(newNovel.id);
          console.log('新小说已同步到云端');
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
      console.log('开始删除小说:', novelId);
      
      // 1. 先从本地删除
      await deleteNovel(novelId);
      console.log('本地删除完成');
      
      // 2. 如果用户已登录，从数据库中删除
      if (user) {
        try {
          console.log('从数据库删除小说...');
          
          // 先删除章节
          const { error: chaptersError } = await supabase
            .from('novel_chapters')
            .delete()
            .eq('novel_id', novelId);
          
          if (chaptersError) {
            console.error('删除章节失败:', chaptersError);
            throw chaptersError;
          }
          
          // 再删除小说
          const { error: novelError } = await supabase
            .from('novels')
            .delete()
            .eq('id', novelId)
            .eq('user_id', user.id);
          
          if (novelError) {
            console.error('删除小说失败:', novelError);
            throw novelError;
          }
          
          console.log('数据库删除完成');
          toast.success('小说已删除并同步到云端');
          
        } catch (error) {
          console.error('数据库删除失败:', error);
          toast.error('本地删除成功，但云端删除失败');
          return;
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

  // 手动从云端导入小说 - 只在用户明确操作时调用
  const handleManualImportFromCloud = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      setIsLoading(true);
      console.log('手动从云端加载小说...');
      
      // 手动调用loadFromSupabase
      await loadFromSupabase();
      
      toast.success('从云端加载完成');
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportFromCloud = async (cloudNovels: Novel[]) => {
    try {
      setIsLoading(true);
      
      // 合并云端小说到本地
      if (mergeNovels && typeof mergeNovels === 'function') {
        const mergedNovels = mergeNovels(cloudNovels);
        console.log('合并后的小说数量:', mergedNovels.length);
        
        // 如果用户已登录，同步到云端
        if (user) {
          try {
            // 为每个小说单独同步
            for (const novel of cloudNovels) {
              await syncToSupabase(novel.id);
            }
            console.log('导入的小说已同步到云端');
          } catch (error) {
            console.error('同步到云端失败:', error);
          }
        }
        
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
    handleImportFromCloud,
    handleManualImportFromCloud // 新增手动导入函数
  };
}
