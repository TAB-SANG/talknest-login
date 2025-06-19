
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import SimpleNovelHeader from '@/components/novel/SimpleNovelHeader';
import NovelList from '@/components/novel/NovelList';
import NovelSearch from '@/components/novel/NovelSearch';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import NovelCloudSyncDropdown from '@/components/novel/NovelCloudSyncDropdown';
import ErrorBoundary from '@/components/ErrorBoundary';
import OverwriteConfirmDialog from '@/components/cloud/OverwriteConfirmDialog';
import { useNovelTitleEditor } from '@/hooks/useNovelTitleEditor';
import { useNovelEditing } from '@/hooks/useNovelEditing';
import { useNovel } from '@/contexts/NovelContext';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { Novel } from '@/types/novel';

const NovelEditor = () => {
  const { user } = useAuth();
  const location = useLocation();
  const { mergeNovels } = useNovel();
  const [overwriteDialog, setOverwriteDialog] = useState<{
    isOpen: boolean;
    fileName: string;
    fileType: string;
    pendingAction: (() => void) | null;
  }>({
    isOpen: false,
    fileName: '',
    fileType: '',
    pendingAction: null
  });

  const {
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
    handleBackToDashboard
  } = useNovelEditing();
  
  const {
    editingNovelId,
    editTitle,
    setEditTitle,
    handleStartEdit,
    handleCancelEdit,
    handleSaveEdit
  } = useNovelTitleEditor();

  // 处理覆盖确认
  const handleOverwriteConfirm = () => {
    if (overwriteDialog.pendingAction) {
      overwriteDialog.pendingAction();
    }
    setOverwriteDialog({
      isOpen: false,
      fileName: '',
      fileType: '',
      pendingAction: null
    });
  };

  // 处理覆盖取消
  const handleOverwriteCancel = () => {
    setOverwriteDialog({
      isOpen: false,
      fileName: '',
      fileType: '',
      pendingAction: null
    });
    toast.info('文件加载已取消');
  };

  // 检查是否存在同名小说
  const checkDuplicateNovel = (title: string): boolean => {
    return novels.some(novel => novel.title === title);
  };

  // 简化的云端文件加载处理
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction === 'load_novel') {
      handleCloudFileLoad(state.cloudFile);
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (cloudFile: any) => {
    try {
      console.log('加载云端小说文件:', cloudFile.name);
      
      if (cloudFile.type !== 'novel') {
        toast.error('该文件不是小说文件');
        return;
      }
      
      const content = cloudFile.content;
      
      if (cloudFile.subtype === 'complete' && content.novels) {
        // 完整小说库
        const validNovels = content.novels.filter((novel: any) => 
          novel && novel.title && !novel.rules
        );
        
        if (validNovels.length === 0) {
          toast.error('文件中没有找到有效的小说数据');
          return;
        }
        
        const duplicateNovels = validNovels.filter((novel: Novel) => 
          checkDuplicateNovel(novel.title)
        );
        
        if (duplicateNovels.length > 0) {
          const duplicateNames = duplicateNovels.map((novel: Novel) => novel.title).join(', ');
          setOverwriteDialog({
            isOpen: true,
            fileName: `${duplicateNovels.length}个小说 (${duplicateNames})`,
            fileType: 'novel',
            pendingAction: () => loadNovels(validNovels)
          });
          return;
        }
        
        await loadNovels(validNovels);
        
      } else if (cloudFile.subtype === 'single' && content.novel) {
        // 单个小说
        const novel = content.novel;
        
        if (!novel.title) {
          toast.error('小说数据格式错误');
          return;
        }
        
        if (checkDuplicateNovel(novel.title)) {
          setOverwriteDialog({
            isOpen: true,
            fileName: novel.title,
            fileType: 'novel',
            pendingAction: () => loadNovels([novel])
          });
          return;
        }
        
        await loadNovels([novel]);
        
      } else {
        toast.error('不支持的小说文件格式');
      }
    } catch (error) {
      console.error('加载云端小说文件失败:', error);
      toast.error('加载云端小说文件失败');
    }
  };

  const loadNovels = async (novelsToLoad: Novel[]) => {
    try {
      console.log('加载小说到本地库，数量:', novelsToLoad.length);
      
      // 确保数据格式正确
      const formattedNovels = novelsToLoad.map(novel => ({
        ...novel,
        id: novel.id || `novel-${Date.now()}-${Math.random()}`,
        title: novel.title || '未命名小说',
        description: novel.description || '',
        summary: novel.summary || '',
        tags: Array.isArray(novel.tags) ? novel.tags : [],
        chapters: Array.isArray(novel.chapters) ? novel.chapters.map(chapter => ({
          ...chapter,
          id: chapter.id || `chapter-${Date.now()}-${Math.random()}`,
          title: chapter.title || '未命名章节',
          content: chapter.content || '',
          createdAt: chapter.createdAt ? new Date(chapter.createdAt) : new Date(),
          updatedAt: chapter.updatedAt ? new Date(chapter.updatedAt) : new Date()
        })) : [],
        createdAt: novel.createdAt ? new Date(novel.createdAt) : new Date(),
        updatedAt: novel.updatedAt ? new Date(novel.updatedAt) : new Date()
      }));
      
      mergeNovels(formattedNovels);
      
      if (formattedNovels.length === 1) {
        toast.success(`小说 "${formattedNovels[0].title}" 已成功加载`);
      } else {
        toast.success(`已成功加载 ${formattedNovels.length} 本小说`);
      }
    } catch (error) {
      console.error('加载小说失败:', error);
      toast.error('加载小说失败');
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <div className="max-w-screen-xl mx-auto pt-4 px-4">
          <Button 
            variant="ghost" 
            className="flex items-center gap-1 mb-2" 
            onClick={handleBackToDashboard}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>返回仪表盘</span>
          </Button>
        </div>
        
        <SimpleNovelHeader 
          title="小说库"
          isLoading={isLoading}
          isUserLoggedIn={!!user}
          onLogin={handleLogin}
        />

        <div className="max-w-screen-xl mx-auto p-4 space-y-6">
          {user && (
            <div className="flex gap-4">
              <NovelCloudSyncDropdown 
                novels={novels}
                onUploadSuccess={() => {
                  console.log('小说上传成功');
                  toast.success('小说已成功上传到云端');
                }}
              />
            </div>
          )}

          <NovelSearch 
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onCreateClick={() => setIsCreateDialogOpen(true)}
          />

          <ErrorBoundary>
            <NovelList 
              novels={novels} 
              onNovelClick={handleNovelClick} 
              onCreateClick={() => setIsCreateDialogOpen(true)}
              searchQuery={searchQuery}
              onEditClick={(novel) => handleStartEdit(novel.id, novel.title)}
              onDeleteClick={handleDeleteNovel}
              editingNovelId={editingNovelId}
              editTitle={editTitle}
              onEditTitleChange={setEditTitle}
              onSaveEdit={() => handleSaveEdit(editingNovelId!)}
              onCancelEdit={handleCancelEdit}
            />
          </ErrorBoundary>
        </div>

        <CreateNovelDialog 
          isOpen={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          onCreateNovel={handleCreateNovel}
        />

        <OverwriteConfirmDialog
          isOpen={overwriteDialog.isOpen}
          fileName={overwriteDialog.fileName}
          fileType={overwriteDialog.fileType}
          onConfirm={handleOverwriteConfirm}
          onCancel={handleOverwriteCancel}
        />
      </div>
    </ErrorBoundary>
  );
};

export default NovelEditor;
