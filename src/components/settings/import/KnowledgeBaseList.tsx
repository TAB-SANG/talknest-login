
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ImportedItem } from './types';

interface KnowledgeBaseEntry {
  axis: string;
  tag: string;
  explanation?: string;
  examples?: string;
}

interface KnowledgeBaseListProps {
  knowledgeBaseEntries: KnowledgeBaseEntry[];
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
  isLoadingKnowledgeBase: boolean;
}

const KnowledgeBaseList = ({ 
  knowledgeBaseEntries, 
  selectedItems, 
  onItemSelection,
  isLoadingKnowledgeBase 
}: KnowledgeBaseListProps) => {
  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (isLoadingKnowledgeBase) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        <span className="ml-2">加载中...</span>
      </div>
    );
  }

  if (knowledgeBaseEntries.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        标签维度知识库为空
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择标签维度知识</div>
      <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
        {knowledgeBaseEntries.map((entry, index) => (
          <div key={`kb-${index}`} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
            <Checkbox 
              id={`kb-${index}`} 
              checked={isItemSelected(`kb-${index}`, "knowledge")}
              onCheckedChange={() => onItemSelection(
                `kb-${index}`, 
                "knowledge",
                `${entry.axis} - ${entry.tag}`
              )}
            />
            <label 
              htmlFor={`kb-${index}`} 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
            >
              {entry.axis} - {entry.tag}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeBaseList;
