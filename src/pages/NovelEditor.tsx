
import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import NovelHeader from '@/components/novel/NovelHeader';
import NovelList from '@/components/novel/NovelList';
import NovelSearch from '@/components/novel/NovelSearch';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import ResetConfirmDialog from '@/components/novel/ResetConfirmDialog';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useNovelTitleEditor } from '@/hooks/useNovelTitleEditor';
import { useNovelEditing } from '@/hooks/useNovelEditing';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

const NovelEditor = () => {
  const { user } = useAuth();
  const {
    novels,
    searchQuery,
    setSearchQuery,
    isCreateDialogOpen,
    setIsCreateDialogOpen,
    isLoading,
    isResetDialogOpen,
    setIsResetDialogOpen,
    isFileSystemEnabled,
    handleNovelClick,
    handleCreateNovel,
    handleLoadFromSupabase,
    handleLoadFromFileSystem,
    handleEnableFileSystem,
    handleExportNovels,
    handleImportNovels,
    handleClearLocalStorage,
    handleDeleteNovel,
    handleLogin,
    handleBackToDashboard,
    handleRestoreFromBackup
  } = useNovelEditing();
  
  // 使用标题编辑器钩子
  const {
    editingNovelId,
    editTitle,
    setEditTitle,
    handleStartEdit,
    handleCancelEdit,
    handleSaveEdit
  } = useNovelTitleEditor();

  // 首次加载时的数据恢复策略
  useEffect(() => {
    try {
      if (user) {
        console.info('用户已登录，自动从云端加载数据');
        handleLoadFromSupabase().catch(error => {
          console.error('云端加载失败，尝试使用本地数据:', error);
        });
      } else {
        console.info('用户未登录，使用本地数据');
        // 检查是否有文件系统数据
        if (isFileSystemEnabled) {
          console.info('文件系统已启用，尝试从文件系统加载');
          handleLoadFromFileSystem().catch(error => {
            console.error('文件系统加载失败:', error);
          });
        }
      }
    } catch (error) {
      console.error('初始化数据加载失败:', error);
    }
  }, [user, isFileSystemEnabled]);

  // 监控小说数据状态，提供详细日志
  useEffect(() => {
    console.info('=== 小说库状态监控 ===');
    console.info('当前小说库中的小说数量:', novels.length);
    
    if (novels.length > 0) {
      console.info('小说库中的小说清单:', novels.map(n => ({ 
        id: n.id, 
        title: n.title, 
        章节数: n.chapters.length,
        创建时间: n.createdAt,
        更新时间: n.updatedAt
      })));
    } else {
      console.warn('⚠️ 小说库为空，检查数据恢复状态');
      
      // 检查是否有备份可用
      const backupKeys = [
        'novels_backup',
        'novels_safe_backup', 
        'novels_emergency_backup',
        'novels_final_backup',
        'novels_premerge_backup'
      ];
      
      let hasBackup = false;
      backupKeys.forEach(key => {
        if (localStorage.getItem(key)) {
          console.info(`发现可用备份: ${key}`);
          hasBackup = true;
        }
      });
      
      if (!hasBackup) {
        console.error('⚠️ 没有发现任何备份数据');
      }
    }
    console.info('=== 监控结束 ===');
  }, [novels]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        {/* 返回按钮 */}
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
        
        {/* 头部导航 */}
        <NovelHeader 
          title="小说库"
          isLoading={isLoading}
          isUserLoggedIn={!!user}
          onLoadFromCloud={handleLoadFromSupabase}
          onClearLocalData={() => setIsResetDialogOpen(true)}
          onLogin={handleLogin}
          onLoadFromFiles={handleLoadFromFileSystem}
          onExportNovels={handleExportNovels}
          onImportNovels={handleImportNovels}
          isFileSystemEnabled={isFileSystemEnabled}
          onEnableFileSystem={handleEnableFileSystem}
          onRestoreFromBackup={handleRestoreFromBackup}
        />

        {/* 搜索栏 */}
        <div className="max-w-screen-xl mx-auto p-4">
          <NovelSearch 
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onCreateClick={() => setIsCreateDialogOpen(true)}
          />

          {/* 小说列表 */}
          <ErrorBoundary>
            <NovelList 
              novels={novels} 
              onNovelClick={handleNovelClick} 
              onCreateClick={() => setIsCreateDialogOpen(true)}
              searchQuery={searchQuery}
              onEditClick={handleStartEdit}
              onDeleteClick={handleDeleteNovel}
              editingNovelId={editingNovelId}
              editTitle={editTitle}
              onEditTitleChange={setEditTitle}
              onSaveEdit={handleSaveEdit}
              onCancelEdit={handleCancelEdit}
            />
          </ErrorBoundary>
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
    </ErrorBoundary>
  );
};

export default NovelEditor;
