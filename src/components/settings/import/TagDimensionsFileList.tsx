
import React from 'react';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { ImportedItem } from './types';
import TagFileItem from './components/TagFileItem';
import { Skeleton } from '@/components/ui/skeleton';

interface TagDimensionsFileListProps {
  tagDimensionsFiles: TagDimensionsFile[];
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
  isLoading: boolean;
}

const TagDimensionsFileList: React.FC<TagDimensionsFileListProps> = ({
  tagDimensionsFiles,
  selectedItems,
  onItemSelection,
  isLoading
}) => {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (tagDimensionsFiles.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        暂无标签维度文件
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
      {tagDimensionsFiles.map(file => (
        <TagFileItem
          key={file.id}
          file={file}
          isSelected={selectedItems.some(item => item.id === file.id && item.type === 'tagFile')}
          onSelect={onItemSelection}
        />
      ))}
    </div>
  );
};

export default TagDimensionsFileList;
