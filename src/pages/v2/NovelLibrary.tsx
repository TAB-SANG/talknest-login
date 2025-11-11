import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Button } from '@/components/ui/button';
import { Plus, Upload, Trash2, CheckSquare, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useNovel } from '@/contexts/NovelContext';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import NovelCard from '@/components/novel/NovelCard';
import { useNavigate, useLocation } from 'react-router-dom';
import { Novel } from '@/types/novel';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { CloudFile } from '@/services/UnifiedCloudService';

const NovelLibrary = () => {
  const {
    novels,
    createNovel,
    importNovels,
    setNovels,
    deleteNovel
  } = useNovel();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedNovelIds, setSelectedNovelIds] = useState<string[]>([]);
  const [showBatchDeleteDialog, setShowBatchDeleteDialog] = useState(false);

  // 处理云端文件加载
  useEffect(() => {
    const state = location.state as { cloudFile?: CloudFile; loadAction?: string; copyName?: string } | null;
    
    if (state?.cloudFile && state.loadAction === 'loadCloudFile') {
      const cloudFile = state.cloudFile;
      const copyName = state.copyName;
      
      try {
        // 使用副本名称（如果有）或原始名称
        const novelTitle = copyName || cloudFile.name;
        
        // 从云端文件内容创建小说
        const content = cloudFile.content as any;
        
        if (copyName) {
          // 生成副本：创建新小说
          const newNovel: Novel = {
            id: crypto.randomUUID(),
            title: novelTitle,
            description: content.description || '',
            summary: content.summary || '',
            tags: content.tags || [],
            chapters: content.chapters || [],
            cover: content.cover,
            createdAt: new Date(),
            updatedAt: new Date(),
          };

          const updatedNovels = [...novels, newNovel];
          setNovels(updatedNovels);
          localStorage.setItem('novels', JSON.stringify(updatedNovels));
          
          toast({
            title: '加载成功',
            description: `已创建副本"${novelTitle}"`,
          });
        } else {
          // 覆盖模式：找到同名小说并覆盖
          const existingNovelIndex = novels.findIndex(n => n.title === cloudFile.name);
          
          if (existingNovelIndex !== -1) {
            // 覆盖现有小说
            const updatedNovels = [...novels];
            updatedNovels[existingNovelIndex] = {
              ...updatedNovels[existingNovelIndex],
              description: content.description || updatedNovels[existingNovelIndex].description,
              summary: content.summary || updatedNovels[existingNovelIndex].summary,
              tags: content.tags || updatedNovels[existingNovelIndex].tags,
              chapters: content.chapters || updatedNovels[existingNovelIndex].chapters,
              cover: content.cover || updatedNovels[existingNovelIndex].cover,
              updatedAt: new Date(),
            };
            
            setNovels(updatedNovels);
            localStorage.setItem('novels', JSON.stringify(updatedNovels));
            
            toast({
              title: '加载成功',
              description: `已覆盖小说"${cloudFile.name}"`,
            });
          } else {
            // 如果找不到同名小说，创建新小说
            const newNovel: Novel = {
              id: crypto.randomUUID(),
              title: novelTitle,
              description: content.description || '',
              summary: content.summary || '',
              tags: content.tags || [],
              chapters: content.chapters || [],
              cover: content.cover,
              createdAt: new Date(),
              updatedAt: new Date(),
            };

            const updatedNovels = [...novels, newNovel];
            setNovels(updatedNovels);
            localStorage.setItem('novels', JSON.stringify(updatedNovels));
            
            toast({
              title: '加载成功',
              description: `小说"${novelTitle}"已从云端加载到本地库`,
            });
          }
        }
        
        // 清除状态，避免重复加载
        navigate(location.pathname, { replace: true, state: {} });
      } catch (error) {
        console.error('加载云端小说失败:', error);
        toast({
          title: '加载失败',
          description: '从云端加载小说时出错',
          variant: 'destructive'
        });
      }
    }
  }, [location.state, novels, setNovels, navigate, toast]);
  const handleCreateNovel = async (title: string, description: string) => {
    await createNovel(title, description);
    setShowCreateDialog(false);
  };
  const handleImportNovels = async () => {
    await importNovels();
  };
  const handleNovelUpdate = (updatedNovel: Novel) => {
    const updatedNovels = novels.map(novel => novel.id === updatedNovel.id ? updatedNovel : novel);
    setNovels(updatedNovels);
  };

  const handleNovelDelete = async (novel: Novel) => {
    await deleteNovel(novel.id);
  };

  const handleToggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedNovelIds([]);
  };

  const handleToggleSelection = (novelId: string) => {
    setSelectedNovelIds(prev => 
      prev.includes(novelId) 
        ? prev.filter(id => id !== novelId)
        : [...prev, novelId]
    );
  };

  const handleBatchDelete = () => {
    if (selectedNovelIds.length === 0) {
      toast({
        title: '请先选择要删除的小说',
        variant: 'destructive'
      });
      return;
    }
    setShowBatchDeleteDialog(true);
  };

  const handleSelectAll = () => {
    const filteredNovels = novels.filter(novel => 
      novel.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (selectedNovelIds.length === filteredNovels.length) {
      setSelectedNovelIds([]);
    } else {
      setSelectedNovelIds(filteredNovels.map(n => n.id));
    }
  };

  const handleConfirmBatchDelete = async () => {
    try {
      console.log('开始批量删除，选中的小说ID:', selectedNovelIds);
      
      // 一次性过滤掉所有要删除的小说
      const updatedNovels = novels.filter(novel => !selectedNovelIds.includes(novel.id));
      
      console.log('删除前小说数量:', novels.length);
      console.log('删除后小说数量:', updatedNovels.length);
      
      // 更新状态
      setNovels(updatedNovels);
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      // 触发storage事件，通知其他页面更新
      window.dispatchEvent(new Event('storage'));
      
      toast({
        title: `成功删除 ${selectedNovelIds.length} 部小说`,
      });
      
      setSelectedNovelIds([]);
      setSelectionMode(false);
    } catch (error) {
      console.error('批量删除失败:', error);
      toast({
        title: '删除失败',
        description: '部分小说删除失败，请重试',
        variant: 'destructive'
      });
    } finally {
      setShowBatchDeleteDialog(false);
    }
  };
  return <V2Layout>
      <div className="space-y-8 px-6 py-6">
        {/* 左侧按钮区域 */}
        <div className="flex gap-3 items-center">
          {!selectionMode ? (
            <>
              <Button 
                onClick={() => setShowCreateDialog(true)} 
                className="gap-2 h-10 px-6 bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 text-white border-0 shadow-button hover:shadow-button-hover will-change-transform transform hover:-translate-y-0.5 transition-all duration-200 ease-out font-medium"
              >
                <Plus className="w-4 h-4" />
                新建作品
              </Button>
              <Button 
                onClick={handleImportNovels} 
                className="gap-2 h-10 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white border-0 shadow-button hover:shadow-button-hover will-change-transform transform hover:-translate-y-0.5 transition-all duration-200 ease-out font-medium"
              >
                <Upload className="w-4 h-4" />
                本地导入作品
              </Button>
              <Button 
                onClick={handleToggleSelectionMode}
                variant="outline"
                className="gap-2 h-10 px-5 border-primary/30 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
              >
                <CheckSquare className="w-4 h-4" />
                批量管理
              </Button>
            </>
          ) : (
            <>
              <Button 
                onClick={handleToggleSelectionMode}
                variant="outline"
                className="gap-2"
              >
                <X className="w-4 h-4" />
                取消选择
              </Button>
              <Button 
                onClick={handleSelectAll}
                variant="outline"
                className="gap-2"
              >
                <CheckSquare className="w-4 h-4" />
                {selectedNovelIds.length === novels.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase())).length && novels.length > 0 ? '取消全选' : '全选'}
              </Button>
              <Button 
                onClick={handleBatchDelete}
                variant="destructive"
                className="gap-2"
                disabled={selectedNovelIds.length === 0}
              >
                <Trash2 className="w-4 h-4" />
                删除选中 ({selectedNovelIds.length})
              </Button>
            </>
          )}
        </div>

        {/* 主要内容区域 */}
        <div className="min-h-[500px]">
          {novels.length === 0 ? <div className="flex items-center justify-center h-[calc(100vh-200px)]">
              <div className="text-center">
                <h1 className="font-xingkai text-6xl mb-4 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent animate-gradient">
                  恭喜宿主觉醒码字系统，码字即可变强
                </h1>
                <p className="text-sm text-muted-foreground mt-8">点击"新建作品"开始创作您的第一部小说</p>
              </div>
            </div> : <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-4">
              {novels.filter(novel => novel.title.toLowerCase().includes(searchQuery.toLowerCase())).map(novel => <NovelCard 
                key={novel.id} 
                novel={novel} 
                onClick={(n) => selectionMode ? handleToggleSelection(n.id) : navigate(`/v2/novels/${n.id}`)} 
                onUpdate={handleNovelUpdate} 
                onDelete={handleNovelDelete}
                selectionMode={selectionMode}
                selected={selectedNovelIds.includes(novel.id)}
              />)}
            </div>}
        </div>

        {/* 创建小说对话框 */}
        <CreateNovelDialog isOpen={showCreateDialog} onOpenChange={setShowCreateDialog} onCreateNovel={handleCreateNovel} />
        
        {/* 批量删除确认对话框 */}
        <AlertDialog open={showBatchDeleteDialog} onOpenChange={setShowBatchDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认批量删除</AlertDialogTitle>
              <AlertDialogDescription>
                您确定要删除选中的 {selectedNovelIds.length} 部小说吗？此操作无法撤销，将永久删除这些小说及其所有章节。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmBatchDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                确认删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </V2Layout>;
};
export default NovelLibrary;