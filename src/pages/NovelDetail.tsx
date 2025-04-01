
import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

import NovelHeader from '@/components/novel/NovelHeader';
import ChapterList from '@/components/novel/ChapterList';
import NovelSummary from '@/components/novel/NoveSummary';
import ChapterEditDialog from '@/components/novel/ChapterEditDialog';
import DeleteChapterDialog from '@/components/novel/DeleteChapterDialog';
import { useChapterOperations } from '@/hooks/useChapterOperations';
import { useSyncOperations } from '@/hooks/useSyncOperations';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { novels, currentNovel, isSummaryProcessing, moveChapterUp, moveChapterDown } = useAi();
  
  const {
    // 状态
    editChapterId,
    editChapterTitle,
    editChapterContent,
    isEditChapterDialogOpen,
    deleteChapterId,
    isDeleteChapterDialogOpen,
    
    // 设置状态的方法
    setEditChapterTitle,
    setEditChapterContent,
    setIsEditChapterDialogOpen,
    setIsDeleteChapterDialogOpen,
    
    // 操作方法
    selectCurrentNovel,
    checkNovelExists,
    handleGoBack,
    handleAddChapter,
    handleEditChapter,
    handleUpdateChapter,
    handleDeleteChapterConfirm,
    handleDeleteChapter,
    handleGenerateSummary
  } = useChapterOperations(id);
  
  const { isSyncing, handleSyncToSupabase } = useSyncOperations(id);

  // 确保选择正确的小说
  useEffect(() => {
    selectCurrentNovel();
  }, [id]);

  // 如果没有找到小说，返回小说库
  useEffect(() => {
    checkNovelExists(novels);
  }, [novels, id]);

  if (!currentNovel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NovelHeader 
        title={currentNovel.title}
        user={user}
        isSyncing={isSyncing}
        onSyncToSupabase={() => handleSyncToSupabase(user)}
        onGoBack={handleGoBack}
      />

      <div className="flex-1 p-4 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
          {/* 左侧章节列表 */}
          <ChapterList 
            chapters={currentNovel.chapters}
            onAddChapter={handleAddChapter}
            onEditChapter={handleEditChapter}
            onDeleteChapterConfirm={handleDeleteChapterConfirm}
            onMoveChapterUp={(chapterId) => moveChapterUp(currentNovel.id, chapterId)}
            onMoveChapterDown={(chapterId) => moveChapterDown(currentNovel.id, chapterId)}
          />

          {/* 右侧摘要 */}
          <NovelSummary 
            summary={currentNovel.summary}
            isSummaryProcessing={isSummaryProcessing}
            onGenerateSummary={handleGenerateSummary}
          />
        </div>
      </div>

      {/* 编辑章节对话框 */}
      <ChapterEditDialog 
        isOpen={isEditChapterDialogOpen}
        onOpenChange={setIsEditChapterDialogOpen}
        title={editChapterTitle}
        content={editChapterContent}
        onTitleChange={setEditChapterTitle}
        onContentChange={setEditChapterContent}
        onUpdate={handleUpdateChapter}
      />

      {/* 删除章节确认对话框 */}
      <DeleteChapterDialog 
        isOpen={isDeleteChapterDialogOpen}
        onOpenChange={setIsDeleteChapterDialogOpen}
        onDelete={handleDeleteChapter}
      />
    </div>
  );
};

export default NovelDetail;
