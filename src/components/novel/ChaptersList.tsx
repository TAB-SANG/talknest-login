
import React from 'react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from '@/components/ui/button';
import { FileText, Edit2, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { Novel } from '@/types/novel';

interface ChaptersListProps {
  novel: Novel;
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onEditChapter: (chapterId: string, title: string, content: string) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapterUp: (chapterId: string) => void;
  onMoveChapterDown: (chapterId: string) => void;
}

export function ChaptersList({
  novel,
  selectedChapterId,
  onSelectChapter,
  onEditChapter,
  onDeleteChapter,
  onMoveChapterUp,
  onMoveChapterDown
}: ChaptersListProps) {
  return (
    <div className="h-full flex flex-col">
      {/* 章节列表标题 */}
      <div className="p-4 border-b bg-gray-50">
        <h2 className="text-lg font-semibold">章节列表</h2>
      </div>

      {/* 章节列表内容 */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {novel.chapters.map((chapter, index) => (
            <div 
              key={chapter.id} 
              className={`p-3 bg-white rounded border transition-colors ${
                selectedChapterId === chapter.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div 
                    className="font-medium text-sm truncate cursor-pointer"
                    onClick={() => onSelectChapter(chapter.id)}
                  >
                    {chapter.title}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => onEditChapter(chapter.id, chapter.title, chapter.content)}
                    className="h-6 w-6 p-0"
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => onDeleteChapter(chapter.id)}
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => onMoveChapterUp(chapter.id)}
                    disabled={index === 0}
                    className="h-6 w-6 p-0"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => onMoveChapterDown(chapter.id)}
                    disabled={index === novel.chapters.length - 1}
                    className="h-6 w-6 p-0"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
