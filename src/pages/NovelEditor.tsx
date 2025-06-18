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
  const { mergeNovels, syncToSupabase, loadFromSupabase } = useNovel();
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

  // 保持现有的 useEffect - 不自动同步
  useEffect(() => {
    console.log('NovelEditor 已加载，当前小说数量:', novels.length);
  }, [novels.length]);

  // 检查是否存在同名小说
  const checkDuplicateNovel = (title: string): boolean => {
    return novels.some(novel => novel.title === title);
  };

  // 超级严格的大纲数据检查函数
  const isOutlineData = (data: any): boolean => {
    if (!data || typeof data !== 'object') return false;
    
    // 检查是否包含大纲相关的任何属性
    const outlineProperties = [
      'rules', 'isGeneratedOutline', 'outlineContent', 'rule_name',
      'parameters', 'explanation', 'purpose', 'chapter_cycle',
      'placement', 'reader_attraction', 'novel_types'
    ];
    
    const hasOutlineProps = outlineProperties.some(prop => 
      data.hasOwnProperty(prop) && data[prop] !== undefined && data[prop] !== null
    );
    
    if (hasOutlineProps) return true;
    
    // 检查嵌套对象
    if (data.content && typeof data.content === 'object') {
      return isOutlineData(data.content);
    }
    
    if (data.novel && typeof data.novel === 'object') {
      return isOutlineData(data.novel);
    }
    
    if (Array.isArray(data.novels)) {
      return data.novels.some((item: any) => isOutlineData(item));
    }
    
    // 检查名称关键词
    const name = (data.name || data.title || '').toLowerCase();
    return name.includes('大纲') || 
           name.includes('outline') || 
           name.includes('规则') || 
           name.includes('rule');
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

  // 强化的删除处理函数 - 保持现有逻辑
  const handleEnhancedDeleteNovel = async (novelId: string) => {
    try {
      console.log('开始删除小说:', novelId);
      await handleDeleteNovel(novelId);
      console.log('本地删除完成');
      
      if (user) {
        try {
          console.log('删除操作完成，无需自动重新加载');
        } catch (error) {
          console.error('删除后处理失败:', error);
        }
      }
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
    }
  };

  // 处理云端文件加载 - 绝对禁止加载大纲文件
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction) {
      console.log('检测到云端文件加载请求:', state.cloudFile);
      
      // 严格检查：只处理明确标记为小说的文件
      if (state.cloudFile.type !== 'novel') {
        console.log('文件类型不是小说，拒绝加载:', state.cloudFile.type);
        toast.error('该文件不是小说文件，无法加载到小说库');
        window.history.replaceState({}, document.title);
        return;
      }
      
      // 超级严格检查：确保内容不包含任何大纲数据
      if (isOutlineData(state.cloudFile)) {
        console.log('检测到大纲数据，绝对拒绝加载');
        toast.error('检测到大纲数据，绝对禁止加载到小说库');
        window.history.replaceState({}, document.title);
        return;
      }
      
      handleCloudFileLoad(state);
      
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (state: any) => {
    try {
      const { cloudFile } = state;
      console.log('处理云端小说文件加载:', cloudFile.name);
      
      const content = cloudFile.content;
      
      // 再次确认文件类型
      if (cloudFile.type !== 'novel') {
        toast.error('该文件不是小说文件，无法加载到小说库');
        return;
      }
      
      // 最后一道防线：确保内容绝对不包含大纲数据
      if (isOutlineData(content)) {
        console.log('内容包含大纲数据，绝对拒绝加载');
        toast.error('检测到大纲数据，绝对禁止加载到小说库');
        return;
      }
      
      if (cloudFile.subtype === 'complete' && content.novels) {
        // 过滤掉任何可能的大纲数据
        const validNovels = content.novels.filter((novel: any) => {
          return !isOutlineData(novel) && 
                 novel.chapters && 
                 Array.isArray(novel.chapters);
        });
        
        if (validNovels.length === 0) {
          toast.error('文件中没有找到有效的小说数据');
          return;
        }
        
        const duplicateNovels = validNovels.filter((novel: any) => 
          checkDuplicateNovel(novel.title)
        );
        
        if (duplicateNovels.length > 0) {
          const duplicateNames = duplicateNovels.map((novel: any) => novel.title).join(', ');
          setOverwriteDialog({
            isOpen: true,
            fileName: `${duplicateNovels.length}个小说 (${duplicateNames})`,
            fileType: 'novel',
            pendingAction: () => loadCompleteNovelLibrary({ novels: validNovels })
          });
          return;
        }
        
        await loadCompleteNovelLibrary({ novels: validNovels });
        
      } else if (cloudFile.subtype === 'single' && content.novel) {
        // 检查单个小说
        if (isOutlineData(content.novel)) {
          toast.error('检测到大纲数据，绝对禁止加载到小说库');
          return;
        }
        
        if (checkDuplicateNovel(content.novel.title)) {
          setOverwriteDialog({
            isOpen: true,
            fileName: content.novel.title,
            fileType: 'novel',
            pendingAction: () => loadSingleNovel(content)
          });
          return;
        }
        
        await loadSingleNovel(content);
        
      } else {
        toast.error('云端小说文件格式不正确或不支持');
      }
    } catch (error) {
      console.error('处理云端小说文件加载失败:', error);
      toast.error('加载云端小说文件失败');
    }
  };

  const loadCompleteNovelLibrary = async (content: any) => {
    console.log('加载完整小说库，小说数量:', content.novels.length);
    const novelsToImport = content.novels.map((novel: any) => ({
      ...novel,
      createdAt: new Date(novel.createdAt),
      updatedAt: new Date(novel.updatedAt),
      chapters: novel.chapters?.map((chapter: any) => ({
        ...chapter,
        createdAt: new Date(chapter.createdAt),
        updatedAt: new Date(chapter.updatedAt)
      })) || []
    }));
    
    mergeNovels(novelsToImport);
    console.log('合并后小说数量:', novelsToImport.length);
    toast.success(`云端小说库已成功加载，包含 ${novelsToImport.length} 本小说`);
  };

  const loadSingleNovel = async (content: any) => {
    console.log('加载单个小说:', content.novel.title);
    const novelToImport = {
      ...content.novel,
      createdAt: new Date(content.novel.createdAt),
      updatedAt: new Date(content.novel.updatedAt),
      chapters: content.novel.chapters?.map((chapter: any) => ({
        ...chapter,
        createdAt: new Date(chapter.createdAt),
        updatedAt: new Date(chapter.updatedAt)
      })) || []
    };
    
    mergeNovels([novelToImport]);
    toast.success(`云端小说 "${content.novel.title}" 已成功加载`);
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
            <NovelCloudSyncDropdown 
              novels={novels}
              onUploadSuccess={() => {
                console.log('小说上传成功');
                toast.success('小说已成功上传到云端');
              }}
            />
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
              onDeleteClick={handleEnhancedDeleteNovel}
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
