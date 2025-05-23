
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNovel } from '@/contexts/NovelContext';
import { ImportedItem } from './types';

interface NovelSelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const NovelSelector: React.FC<NovelSelectorProps> = ({
  selectedItems,
  onItemSelection
}) => {
  const { novels } = useNovel();

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (novels.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        没有找到小说
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择要导入的内容</div>
      <ScrollArea className="max-h-[300px] p-2 border rounded-md">
        <div className="space-y-4">
          {novels.map((novel) => (
            <div key={novel.id} className="space-y-2">
              <div className="font-medium text-sm">{novel.title}</div>
              
              {/* 小说摘要 */}
              {novel.summary && (
                <div className="flex items-center space-x-2 ml-4">
                  <Checkbox 
                    id={`summary-${novel.id}`}
                    checked={isItemSelected(`summary-${novel.id}`, "summary")}
                    onCheckedChange={() => onItemSelection(
                      `summary-${novel.id}`, 
                      "summary",
                      `${novel.title} - 摘要`
                    )}
                  />
                  <label 
                    htmlFor={`summary-${novel.id}`} 
                    className="text-sm cursor-pointer"
                  >
                    摘要
                  </label>
                </div>
              )}
              
              {/* 小说章节 */}
              {novel.chapters.map((chapter) => (
                <div key={chapter.id} className="flex items-center space-x-2 ml-4">
                  <Checkbox 
                    id={`chapter-${chapter.id}`}
                    checked={isItemSelected(`chapter-${chapter.id}`, "chapter")}
                    onCheckedChange={() => onItemSelection(
                      `chapter-${chapter.id}`, 
                      "chapter",
                      `${novel.title} - ${chapter.title}`
                    )}
                  />
                  <label 
                    htmlFor={`chapter-${chapter.id}`} 
                    className="text-sm cursor-pointer flex-1"
                  >
                    {chapter.title}
                  </label>
                </div>
              ))}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default NovelSelector;
