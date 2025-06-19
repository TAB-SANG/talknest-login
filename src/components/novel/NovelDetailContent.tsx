
import React from 'react';
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Novel, NovelChapter } from '@/types/novel';
import { ChaptersList } from './ChaptersList';
import { ChapterViewer } from './ChapterViewer';

interface NovelDetailContentProps {
  novel: Novel;
  selectedChapterId: string | null;
  selectedChapter: NovelChapter | null;
  editingChapterId: string | null;
  editingTitle: string;
  editingContent: string;
  isSummaryProcessing: boolean;
  onSelectChapter: (chapterId: string) => void;
  onEditChapter: (chapterId: string, title: string, content: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapterUp: (chapterId: string) => void;
  onMoveChapterDown: (chapterId: string) => void;
  onAddChapter: () => void;
  onGenerateSummary: () => void;
  setEditingTitle: (title: string) => void;
  setEditingContent: (content: string) => void;
}

export function NovelDetailContent({
  novel,
  selectedChapterId,
  selectedChapter,
  editingChapterId,
  editingTitle,
  editingContent,
  isSummaryProcessing,
  onSelectChapter,
  onEditChapter,
  onSaveEdit,
  onCancelEdit,
  onDeleteChapter,
  onMoveChapterUp,
  onMoveChapterDown,
  onAddChapter,
  onGenerateSummary,
  setEditingTitle,
  setEditingContent
}: NovelDetailContentProps) {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="h-[calc(100vh-140px)] rounded-lg border"
    >
      {/* 左侧：章节列表 */}
      <ResizablePanel defaultSize={40} minSize={30}>
        <ChaptersList
          novel={novel}
          selectedChapterId={selectedChapterId}
          onSelectChapter={onSelectChapter}
          onEditChapter={onEditChapter}
          onDeleteChapter={onDeleteChapter}
          onMoveChapterUp={onMoveChapterUp}
          onMoveChapterDown={onMoveChapterDown}
          onAddChapter={onAddChapter}
        />
      </ResizablePanel>

      <ResizableHandle withHandle />

      {/* 右侧：章节内容编辑或摘要 */}
      <ResizablePanel defaultSize={60} minSize={40}>
        <ChapterViewer
          novel={novel}
          selectedChapter={selectedChapter}
          editingChapterId={editingChapterId}
          editingTitle={editingTitle}
          editingContent={editingContent}
          isSummaryProcessing={isSummaryProcessing}
          onSaveEdit={onSaveEdit}
          onCancelEdit={onCancelEdit}
          onGenerateSummary={onGenerateSummary}
          setEditingTitle={setEditingTitle}
          setEditingContent={setEditingContent}
        />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
