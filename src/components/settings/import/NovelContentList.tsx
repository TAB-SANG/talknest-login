
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Novel } from '@/contexts/NovelContext';
import { ImportedItem } from './types';

interface NovelContentListProps {
  selectedNovel: Novel | undefined;
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const NovelContentList = ({ selectedNovel, selectedItems, onItemSelection }: NovelContentListProps) => {
  if (!selectedNovel) return null;

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  return (
    <div className="space-y-4">
      <div className="font-medium">选择章节和摘要</div>
      <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
        <div className="flex items-center space-x-2 py-2 border-b">
          <Checkbox 
            id="summary" 
            checked={isItemSelected("summary", "summary")}
            onCheckedChange={() => onItemSelection("summary", "summary", "摘要")}
          />
          <label 
            htmlFor="summary" 
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
          >
            摘要
          </label>
        </div>
        
        {selectedNovel.chapters.map((chapter, index) => (
          <div key={chapter.id} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
            <Checkbox 
              id={chapter.id} 
              checked={isItemSelected(chapter.id, "chapter")}
              onCheckedChange={() => onItemSelection(
                chapter.id, 
                "chapter", 
                `第${index + 1}章: ${chapter.title || `无标题章节 ${index + 1}`}`
              )}
            />
            <label 
              htmlFor={chapter.id} 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
            >
              第{index + 1}章: {chapter.title || `无标题章节 ${index + 1}`}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NovelContentList;
