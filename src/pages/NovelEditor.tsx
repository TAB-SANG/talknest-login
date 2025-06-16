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

  // 页面加载时强制从云端同步数据，确保前后端一致
  useEffect(() => {
    const forceSync = async () => {
      if (user) {
        try {
          console.log('强制从云端同步数据...');
          await loadFromSupabase(user.id);
          console.log('云端数据强制同步完成');
        } catch (error) {
          console.error('强制同步云端数据失败:', error);
        }
      }
    };
    
    forceSync();
  }, [user, loadFromSupabase]);

  // 检查是否存在同名小说
  const checkDuplicateNovel = (title: string): boolean => {
    return novels.some(novel => novel.title === title);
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

  // 强化的删除处理函数
  const handleEnhancedDeleteNovel = async (novelId: string) => {
    try {
      console.log('开始删除小说:', novelId);
      
      // 1. 先从本地删除
      await handleDeleteNovel(novelId);
      console.log('本地删除完成');
      
      // 2. 如果用户已登录，同步删除到云端
      if (user) {
        try {
          console.log('同步删除到云端...');
          await syncToSupabase(user.id);
          console.log('云端同步完成');
        } catch (error) {
          console.error('云端同步失败:', error);
          toast.warning('本地删除成功，但云端同步失败');
        }
      }
      
      // 3. 强制重新加载数据确保一致性
      if (user) {
        setTimeout(async () => {
          try {
            await loadFromSupabase(user.id);
            console.log('数据重新加载完成');
          } catch (error) {
            console.error('重新加载数据失败:', error);
          }
        }, 1000);
      }
      
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
    }
  };

  // 处理云端文件加载
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction) {
      console.log('检测到云端小说文件加载请求:', state);
      handleCloudFileLoad(state);
      
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (state: any) => {
    try {
      const { cloudFile } = state;
      console.log('处理云端小说文件加载:', cloudFile.name);
      console.log('文件内容:', cloudFile.content);
      
      const content = cloudFile.content;
      
      // 检查文件类型，只处理小说类型的文件
      if (cloudFile.type !== 'novel') {
        console.log('文件类型不是小说，跳过加载:', cloudFile.type);
        toast.error('该文件不是小说文件，无法加载到小说库');
        return;
      }
      
      if (cloudFile.subtype === 'complete' && content.novels) {
        // 完整小说库 - 检查是否有重名小说
        const duplicateNovels = content.novels.filter((novel: any) => 
          checkDuplicateNovel(novel.title)
        );
        
        if (duplicateNovels.length > 0) {
          const duplicateNames = duplicateNovels.map((novel: any) => novel.title).join(', ');
          setOverwriteDialog({
            isOpen: true,
            fileName: `${duplicateNovels.length}个小说 (${duplicateNames})`,
            fileType: 'novel',
            pendingAction: () => loadCompleteNovelLibrary(content)
          });
          return;
        }
        
        await loadCompleteNovelLibrary(content);
        
      } else if (cloudFile.subtype === 'single' && content.novel) {
        // 单个小说文件 - 检查重名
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
        
      } else if (cloudFile.subtype === 'selected' && content.novels) {
        // 选中的多个小说 - 检查重名
        const allNovels: Novel[] = [];
        const duplicateNovels: string[] = [];
        
        Object.values(content.novels).forEach((item: any) => {
          if (item.novel) {
            if (checkDuplicateNovel(item.novel.title)) {
              duplicateNovels.push(item.novel.title);
            }
            allNovels.push(item.novel);
          } else if (item.novels) {
            item.novels.forEach((novel: any) => {
              if (checkDuplicateNovel(novel.title)) {
                duplicateNovels.push(novel.title);
              }
              allNovels.push(novel);
            });
          }
        });
        
        if (duplicateNovels.length > 0) {
          setOverwriteDialog({
            isOpen: true,
            fileName: `${duplicateNovels.length}个小说 (${duplicateNovels.join(', ')})`,
            fileType: 'novel',
            pendingAction: () => loadSelectedNovels(content)
          });
          return;
        }
        
        await loadSelectedNovels(content);
        
      } else {
        console.error('不支持的小说文件格式:', content);
        toast.error('云端小说文件格式不正确或不支持');
      }
    } catch (error) {
      console.error('处理云端小说文件加载失败:', error);
      toast.error('加载云端小说文件失败');
    }
  };

  // 加载完整小说库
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
    
    // 如果有重名的，先删除再添加
    const finalNovels = novelsToImport.map((newNovel: any) => {
      const existingIndex = novels.findIndex(novel => novel.title === newNovel.title);
      if (existingIndex !== -1) {
        console.log('覆盖同名小说:', newNovel.title);
      }
      return newNovel;
    });
    
    mergeNovels(finalNovels);
    console.log('合并后小说数量:', finalNovels.length);
    toast.success(`云端小说库已成功加载，包含 ${novelsToImport.length} 本小说`);
  };

  // 加载单个小说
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

  // 加载选中的小说
  const loadSelectedNovels = async (content: any) => {
    console.log('加载选中的小说内容');
    const allNovels: Novel[] = [];
    
    Object.values(content.novels).forEach((item: any) => {
      if (item.novel) {
        const novelToImport = {
          ...item.novel,
          createdAt: new Date(item.novel.createdAt),
          updatedAt: new Date(item.novel.updatedAt),
          chapters: item.novel.chapters?.map((chapter: any) => ({
            ...chapter,
            createdAt: new Date(chapter.createdAt),
            updatedAt: new Date(chapter.updatedAt)
          })) || []
        };
        allNovels.push(novelToImport);
      } else if (item.novels) {
        item.novels.forEach((novel: any) => {
          const novelToImport = {
            ...novel,
            createdAt: new Date(novel.createdAt),
            updatedAt: new Date(novel.updatedAt),
            chapters: novel.chapters?.map((chapter: any) => ({
              ...chapter,
              createdAt: new Date(chapter.createdAt),
              updatedAt: new Date(chapter.updatedAt)
            })) || []
          };
          allNovels.push(novelToImport);
        });
      }
    });
    
    if (allNovels.length > 0) {
      mergeNovels(allNovels);
      console.log('合并后小说数量:', allNovels.length);
      toast.success(`云端文件已成功加载，包含 ${allNovels.length} 本小说`);
    } else {
      toast.error('云端文件中没有找到有效的小说数据');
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
          onConfirm={() => {
            if (overwriteDialog.pendingAction) {
              overwriteDialog.pendingAction();
            }
            setOverwriteDialog({
              isOpen: false,
              fileName: '',
              fileType: '',
              pendingAction: null
            });
          }}
          onCancel={() => {
            setOverwriteDialog({
              isOpen: false,
              fileName: '',
              fileType: '',
              pendingAction: null
            });
            toast.info('文件加载已取消');
          }}
        />
      </div>
    </ErrorBoundary>
  );
};

export default NovelEditor;
