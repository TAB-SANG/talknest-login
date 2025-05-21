
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ImportedItem } from './types';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';

interface TagDimensionsFileListProps {
  tagDimensionsFiles: TagDimensionsFile[];
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
  isLoading: boolean;
}

const TagDimensionsFileList = ({ 
  tagDimensionsFiles, 
  selectedItems, 
  onItemSelection,
  isLoading 
}: TagDimensionsFileListProps) => {
  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        <span className="ml-2">加载中...</span>
      </div>
    );
  }

  if (tagDimensionsFiles.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        暂无标签维度文件
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择标签维度文件</div>
      <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
        {tagDimensionsFiles.map((file) => (
          <div key={`tf-${file.id}`} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
            <Checkbox 
              id={`tf-${file.id}`} 
              checked={isItemSelected(`tf-${file.id}`, "tagFile")}
              onCheckedChange={() => onItemSelection(
                `tf-${file.id}`, 
                "tagFile",
                file.name
              )}
            />
            <label 
              htmlFor={`tf-${file.id}`} 
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
            >
              {file.name}
              {file.tags && file.tags.length > 0 && (
                <span className="text-xs text-muted-foreground ml-2">
                  ({file.tags.slice(0, 3).join(', ')}{file.tags.length > 3 ? '...' : ''})
                </span>
              )}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TagDimensionsFileList;
