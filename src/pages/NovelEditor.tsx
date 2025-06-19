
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
import { Novel, NovelChapter } from '@/types/novel';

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

  // 数据清洗和格式化函数
  const sanitizeNovelData = (rawNovel: any): Novel => {
    // 确保所有必需字段都存在且格式正确
    const sanitizedNovel: Novel = {
      id: rawNovel.id || `novel-${Date.now()}`,
      title: rawNovel.title || '未命名小说',
      description: rawNovel.description || '',
      summary: rawNovel.summary || '',
      tags: Array.isArray(rawNovel.tags) ? rawNovel.tags : [],
      chapters: [],
      createdAt: rawNovel.createdAt ? new Date(rawNovel.createdAt) : new Date(),
      updatedAt: rawNovel.updatedAt ? new Date(rawNovel.updatedAt) : new Date()
    };

    // 处理章节数据
    if (rawNovel.chapters && Array.isArray(rawNovel.chapters)) {
      sanitizedNovel.chapters = rawNovel.chapters.map((chapter: any, index: number): NovelChapter => ({
        id: chapter.id || `chapter-${index}-${Date.now()}`,
        title: chapter.title || `第${index + 1}章`,
        content: chapter.content || '',
        createdAt: chapter.createdAt ? new Date(chapter.createdAt) : new Date(),
        updatedAt: chapter.updatedAt ? new Date(chapter.updatedAt) : new Date()
      }));
    }

    return sanitizedNovel;
  };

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

  // 处理云端文件加载 - 只在用户明确操作时触发
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction) {
      console.log('检测到云端文件加载请求:', state.cloudFile);
      
      // 严格检查文件类型 - 只处理明确的小说文件
      if (state.cloudFile.type === 'novel') {
        // 额外检查：确保内容不包含大纲数据
        const content = state.cloudFile.content;
        if (content && (content.rules || content.isGeneratedOutline || content.outlineContent)) {
          console.log('检测到大纲数据，拒绝加载到小说库');
          toast.error('检测到大纲数据，无法加载到小说库');
          window.history.replaceState({}, document.title);
          return;
        }
        
        handleCloudFileLoad(state);
      } else {
        console.log('非小说文件，跳过加载:', state.cloudFile.type);
        toast.info('该文件不是小说文件，无法加载到小说库');
      }
      
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (state: any) => {
    try {
      const { cloudFile } = state;
      console.log('处理云端小说文件加载:', cloudFile.name);
      
      const content = cloudFile.content;
      
      // 严格检查文件类型，只处理小说类型的文件
      if (cloudFile.type !== 'novel') {
        console.log('文件类型不是小说，跳过加载:', cloudFile.type);
        toast.error('该文件不是小说文件，无法加载到小说库');
        return;
      }
      
      // 多重检查：确保内容不包含任何大纲数据
      if (content.rules || content.isGeneratedOutline || content.outlineContent) {
        console.log('检测到大纲数据，拒绝加载到小说库');
        toast.error('检测到大纲数据，无法加载到小说库');
        return;
      }
      
      if (cloudFile.subtype === 'complete' && content.novels) {
        // 使用数据清洗函数处理完整小说库
        const validNovels = content.novels
          .filter((novel: any) => {
            const isValid = novel && 
                           novel.title && 
                           !novel.rules &&
                           !novel.isGeneratedOutline &&
                           !novel.outlineContent;
            
            if (!isValid && novel) {
              console.log('过滤掉无效的项目:', novel.title || '未知');
            }
            
            return isValid;
          })
          .map((novel: any) => sanitizeNovelData(novel));
        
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
            pendingAction: () => loadCompleteNovelLibrary(validNovels)
          });
          return;
        }
        
        await loadCompleteNovelLibrary(validNovels);
        
      } else if (cloudFile.subtype === 'single' && content.novel) {
        // 检查单个小说是否为有效小说数据
        if (content.novel.rules || content.novel.isGeneratedOutline || content.novel.outlineContent) {
          toast.error('检测到大纲数据，无法加载到小说库');
          return;
        }
        
        // 使用数据清洗函数处理单个小说
        const sanitizedNovel = sanitizeNovelData(content.novel);
        
        if (checkDuplicateNovel(sanitizedNovel.title)) {
          setOverwriteDialog({
            isOpen: true,
            fileName: sanitizedNovel.title,
            fileType: 'novel',
            pendingAction: () => loadSingleNovel(sanitizedNovel)
          });
          return;
        }
        
        await loadSingleNovel(sanitizedNovel);
        
      } else {
        console.error('不支持的小说文件格式:', content);
        toast.error('云端小说文件格式不正确或不支持');
      }
    } catch (error) {
      console.error('处理云端小说文件加载失败:', error);
      toast.error('加载云端小说文件失败');
    }
  };

  const loadCompleteNovelLibrary = async (novels: Novel[]) => {
    try {
      console.log('加载完整小说库，小说数量:', novels.length);
      mergeNovels(novels);
      console.log('合并后小说数量:', novels.length);
      toast.success(`云端小说库已成功加载，包含 ${novels.length} 本小说`);
    } catch (error) {
      console.error('加载完整小说库失败:', error);
      toast.error('加载小说库失败');
    }
  };

  const loadSingleNovel = async (novel: Novel) => {
    try {
      console.log('加载单个小说:', novel.title);
      mergeNovels([novel]);
      toast.success(`云端小说 "${novel.title}" 已成功加载`);
    } catch (error) {
      console.error('加载单个小说失败:', error);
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
