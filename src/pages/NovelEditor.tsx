
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
  ChevronLeft, 
  FolderIcon, 
  PlusCircle, 
  Search, 
  CloudDownload, 
  LogIn, 
  Loader2,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

const NovelEditor = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { novels, createNovel, selectNovel, loadFromSupabase, clearLocalStorage } = useAi();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  // 首次加载时从Supabase加载数据
  useEffect(() => {
    if (user) {
      handleLoadFromSupabase();
    }
  }, [user]);

  // 记录小说库中有什么小说，方便排查问题
  useEffect(() => {
    console.info('当前小说库中的小说:', novels.map(n => ({ id: n.id, title: n.title })));
  }, [novels]);

  const filteredNovels = searchQuery
    ? novels.filter(novel => novel.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : novels;

  // 处理返回按钮点击事件
  const handleGoBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/');
  };

  const handleCreateNovel = async () => {
    if (!title.trim()) {
      toast.error('请输入小说标题');
      return;
    }

    try {
      await createNovel(title, description);
      toast.success('小说创建成功');
      setTitle('');
      setDescription('');
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
    }
  };

  const handleNovelClick = (novelId: string) => {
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
      await loadFromSupabase();
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearLocalStorage = () => {
    if (clearLocalStorage()) {
      toast.success('本地数据已清除');
      setIsResetDialogOpen(false);
      // 清除后立即从云端重新加载
      if (user) {
        handleLoadFromSupabase();
      }
    } else {
      toast.error('清除本地数据失败');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 头部导航 */}
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleGoBack}
            className="mr-2"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-purple-600">小说库</h1>
        </div>
        
        <div className="flex gap-2">
          {/* 清除本地数据按钮 */}
          <Button
            variant="outline"
            onClick={() => setIsResetDialogOpen(true)}
            className="flex items-center gap-1 text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            清除本地数据
          </Button>
          
          {user ? (
            <Button
              variant="outline"
              onClick={handleLoadFromSupabase}
              disabled={isLoading}
              className="flex items-center gap-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  加载中...
                </>
              ) : (
                <>
                  <CloudDownload className="h-4 w-4" />
                  从云端加载
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => navigate('/login')}
              className="flex items-center gap-1"
            >
              <LogIn className="h-4 w-4" />
              登录
            </Button>
          )}
        </div>
      </header>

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
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <PlusCircle className="mr-2 h-4 w-4" />
                新建小说
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建新小说</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">小说标题</label>
                  <Input
                    placeholder="请输入标题"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">小说简介 (选填)</label>
                  <Textarea
                    placeholder="请输入简介"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleCreateNovel} className="bg-purple-600 hover:bg-purple-700">
                  创建
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* 清除本地数据确认对话框 */}
        <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认清除本地数据</DialogTitle>
              <DialogDescription>
                这将清除所有存储在浏览器中的小说数据。如果您已登录，将会从云端重新加载数据。此操作不可撤销。
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsResetDialogOpen(false)}>
                取消
              </Button>
              <Button variant="destructive" onClick={handleClearLocalStorage}>
                确认清除
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 小说网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredNovels.map((novel) => (
            <div
              key={novel.id}
              className="bg-white rounded-lg shadow-sm border p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer"
              onClick={() => handleNovelClick(novel.id)}
            >
              <FolderIcon className="h-16 w-16 text-yellow-400 mb-4" />
              <p className="text-center font-medium truncate w-full">{novel.title}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {novel.chapters.length} 章节
              </p>
            </div>
          ))}

          {/* 新建小说卡片 */}
          <div
            className="bg-purple-50 rounded-lg shadow-sm border border-dashed border-purple-200 p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <PlusCircle className="h-16 w-16 text-purple-400 mb-4" />
            <p className="text-center font-medium text-purple-600">新建小说</p>
          </div>
        </div>

        {/* 空状态 */}
        {filteredNovels.length === 0 && searchQuery && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">未找到与 "{searchQuery}" 相关的小说</p>
          </div>
        )}
        
        {filteredNovels.length === 0 && !searchQuery && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">目前没有小说，点击"新建小说"开始创作</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NovelEditor;
