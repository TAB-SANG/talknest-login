
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { toast } from 'sonner';

// 导入重构后的组件
import NovelHeader from '@/components/novel/NovelHeader';
import NovelList from '@/components/novel/NovelList';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import ResetConfirmDialog from '@/components/novel/ResetConfirmDialog';

const NovelEditor = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { novels, createNovel, selectNovel, loadFromSupabase, clearLocalStorage } = useAi();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  // 首次加载时从Supabase加载数据
  useEffect(() => {
    if (user) {
      console.info('用户已登录，自动从云端加载数据');
      handleLoadFromSupabase();
    } else {
      console.info('用户未登录，使用本地数据');
    }
  }, [user]);

  // 记录小说库中有什么小说，方便排查问题
  useEffect(() => {
    console.info('当前小说库中的小说数量:', novels.length);
    if (novels.length > 0) {
      console.info('小说库中的小说清单:', novels.map(n => ({ id: n.id, title: n.title, 章节数: n.chapters.length })));
    } else {
      console.info('小说库为空');
    }
  }, [novels]);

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

  const handleNovelClick = (novelId: string) => {
    console.info('选中小说:', novelId);
    selectNovel(novelId);
    navigate(`/novel-editor/detail/${novelId}`);
  };

  const handleLoadFromSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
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
      }
    } else {
      console.error('清除本地数据失败');
      toast.error('清除本地数据失败');
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 头部导航 */}
      <NovelHeader 
        title="小说库"
        isLoading={isLoading}
        isUserLoggedIn={!!user}
        onLoadFromCloud={handleLoadFromSupabase}
        onClearLocalData={() => setIsResetDialogOpen(true)}
        onLogin={handleLogin}
      />

      {/* 搜索栏 */}
      <div className="max-w-screen-xl mx-auto p-4">
        <div className="flex items-center mb-6 gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索小说..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button 
            className="bg-purple-600 hover:bg-purple-700"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            创建新小说
          </Button>
        </div>

        {/* 小说列表 */}
        <NovelList 
          novels={novels} 
          onNovelClick={handleNovelClick} 
          onCreateClick={() => setIsCreateDialogOpen(true)}
          searchQuery={searchQuery}
        />
      </div>

      {/* 创建小说对话框 */}
      <CreateNovelDialog 
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onCreateNovel={handleCreateNovel}
      />

      {/* 重置确认对话框 */}
      <ResetConfirmDialog 
        isOpen={isResetDialogOpen}
        onOpenChange={setIsResetDialogOpen}
        onConfirm={handleClearLocalStorage}
      />
    </div>
  );
};

export default NovelEditor;
