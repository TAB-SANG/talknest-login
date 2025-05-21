
import React from 'react';
import { Check } from 'lucide-react';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { ImportedItem } from '../types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface TagFileItemProps {
  file: TagDimensionsFile;
  isSelected: boolean;
  onSelect: (id: string, type: string, label: string) => void;
}

const TagFileItem: React.FC<TagFileItemProps> = ({ 
  file, 
  isSelected,
  onSelect
}) => {
  return (
    <div
      className={cn(
        "p-3 border rounded-md hover:bg-accent cursor-pointer flex justify-between items-center",
        isSelected ? "border-primary" : "border-border"
      )}
      onClick={() => onSelect(file.id, 'tagFile', file.name)}
    >
      <div className="flex flex-col gap-1">
        <div className="font-medium">{file.name}</div>
        <div className="text-xs text-muted-foreground">
          创建于 {new Date(file.createdAt).toLocaleDateString()}
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {file.tags.slice(0, 3).map((tag, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
          {file.tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{file.tags.length - 3}
            </Badge>
          )}
        </div>
      </div>
      {isSelected && (
        <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
          <Check className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
    </div>
  );
};

export default TagFileItem;
