import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, FileText } from 'lucide-react';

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
}

export const ChapterSidebar: React.FC<ChapterSidebarProps> = ({
  chapters,
  selectedChapterId,
  onSelectChapter,
  onAddChapter
}) => {
  return (
    <div className="w-64 border-r bg-card h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">章节管理</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddChapter}
            className="h-6 w-6 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2">
          {chapters.map((chapter) => (
            <div
              key={chapter.id}
              className={`p-2 rounded cursor-pointer flex items-center gap-2 text-sm transition-colors ${
                selectedChapterId === chapter.id
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-muted'
              }`}
              onClick={() => onSelectChapter(chapter.id)}
            >
              <FileText className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{chapter.title}</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};