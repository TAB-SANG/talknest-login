
import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import SimpleNovelHeader from '@/components/novel/SimpleNovelHeader';
import NovelList from '@/components/novel/NovelList';
import NovelSearch from '@/components/novel/NovelSearch';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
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
    handleNovelClick,
    handleCreateNovel,
    handleDeleteNovel,
    handleLogin,
    handleBackToDashboard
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
        <SimpleNovelHeader 
          title="小说库"
          isLoading={isLoading}
          isUserLoggedIn={!!user}
          onLogin={handleLogin}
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
              onEditClick={(novel) => handleStartEdit(novel.id, novel.title)}
              onDeleteClick={(novelId) => handleDeleteNovel(novelId)}
              editingNovelId={editingNovelId}
              editTitle={editTitle}
              onEditTitleChange={setEditTitle}
              onSaveEdit={() => handleSaveEdit(editingNovelId!)}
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
      </div>
    </ErrorBoundary>
  );
};

export default NovelEditor;
