import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChapterSidebar } from '@/components/v2/novel/ChapterSidebar';
import { ChapterEditor } from '@/components/v2/novel/ChapterEditor';
import { useChapterState } from '@/hooks/novel/useChapterState';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const {
    chapters,
    selectedChapter,
    selectedChapterId,
    isEditing,
    editingTitle,
    editingContent,
    addChapter,
    updateChapterTitle,
    deleteChapter,
    selectChapter,
    startEdit,
    saveCurrentEdit,
    cancelEdit,
    handleTitleChange,
    handleContentChange
  } = useChapterState();

  const handleBackToNovels = () => {
    navigate('/v2/novels');
  };

  return (
    <div className="h-screen flex flex-col">
      {/* 顶部导航栏 */}
      <div className="h-12 border-b flex items-center px-4 bg-background">
        <Button variant="ghost" size="sm" onClick={handleBackToNovels}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回小说库
        </Button>
        <div className="ml-4">
          <h1 className="text-lg font-medium">小说编辑器</h1>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className="flex-1 flex">
        <ChapterSidebar
          chapters={chapters}
          selectedChapterId={selectedChapterId}
          onSelectChapter={selectChapter}
          onAddChapter={addChapter}
          onUpdateChapter={updateChapterTitle}
          onDeleteChapter={deleteChapter}
        />
        <ChapterEditor
          chapter={selectedChapter}
          isEditing={isEditing}
          editingTitle={editingTitle}
          editingContent={editingContent}
          onTitleChange={handleTitleChange}
          onContentChange={handleContentChange}
          onSave={saveCurrentEdit}
          onCancel={cancelEdit}
          onStartEdit={startEdit}
        />
      </div>
    </div>
  );
};

export default NovelDetail;