
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import SimpleNovelHeader from '@/components/novel/SimpleNovelHeader';
import NovelList from '@/components/novel/NovelList';
import NovelSearch from '@/components/novel/NovelSearch';
import CreateNovelDialog from '@/components/novel/CreateNovelDialog';
import NovelCloudSyncDropdown from '@/components/novel/NovelCloudSyncDropdown';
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
              onDeleteClick={(novelId) => handleDeleteNovel(novelId)}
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
      </div>
    </ErrorBoundary>
  );
};

export default NovelEditor;
