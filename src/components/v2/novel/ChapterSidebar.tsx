import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, FileText, Edit3, Save, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Chapter {
  id: string;
  title: string;
  content: string;
}

interface ChapterSidebarProps {
  chapters: Chapter[];
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onAddChapter: () => void;
  onUpdateChapter: (chapterId: string, title: string) => void;
  onDeleteChapter: (chapterId: string) => void;
}

export const ChapterSidebar: React.FC<ChapterSidebarProps> = ({
  chapters,
  selectedChapterId,
  onSelectChapter,
  onAddChapter,
  onUpdateChapter,
  onDeleteChapter
}) => {
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleStartEdit = (chapter: Chapter) => {
    setEditingChapterId(chapter.id);
    setEditingTitle(chapter.title);
  };

  const handleSaveEdit = () => {
    if (editingChapterId && editingTitle.trim()) {
      onUpdateChapter(editingChapterId, editingTitle.trim());
      setEditingChapterId(null);
      setEditingTitle('');
    }
  };

  const handleCancelEdit = () => {
    setEditingChapterId(null);
    setEditingTitle('');
  };

  const handleDeleteChapter = (chapterId: string, chapterTitle: string) => {
    if (confirm(`确定要删除章节"${chapterTitle}"吗？`)) {
      onDeleteChapter(chapterId);
    }
  };

  return (
    <div className="w-64 border-r bg-background flex flex-col h-full">
      {/* 章节管理头部 */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-sm">章节管理</h3>
          <Button
            size="sm"
            onClick={onAddChapter}
            className="h-7 px-2"
          >
            <Plus className="w-3 h-3 mr-1" />
            新建
          </Button>
        </div>
      </div>

      {/* 章节列表 */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              className={cn(
                "relative group rounded-md border transition-colors cursor-pointer",
                selectedChapterId === chapter.id
                  ? "bg-primary/10 border-primary/20"
                  : "hover:bg-muted/50 border-transparent"
              )}
            >
              {editingChapterId === chapter.id ? (
                <div className="p-2">
                  <Input
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    className="h-7 text-xs mb-2"
                    placeholder="章节标题"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSaveEdit();
                      } else if (e.key === 'Escape') {
                        handleCancelEdit();
                      }
                    }}
                  />
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={handleSaveEdit}
                      className="h-6 px-2 text-xs"
                    >
                      <Save className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCancelEdit}
                      className="h-6 px-2 text-xs"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  className="p-2"
                  onClick={() => onSelectChapter(chapter.id)}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    <span className="text-xs font-medium truncate">
                      {chapter.title || `章节 ${index + 1}`}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {chapter.content.length} 字
                  </div>
                  
                  {/* 操作按钮 */}
                  <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(chapter);
                        }}
                        className="h-5 w-5 p-0"
                      >
                        <Edit3 className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChapter(chapter.id, chapter.title);
                        }}
                        className="h-5 w-5 p-0 text-destructive hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {/* 空状态 */}
          {chapters.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-xs">暂无章节</p>
              <p className="text-xs mt-1">点击"新建"创建第一个章节</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};