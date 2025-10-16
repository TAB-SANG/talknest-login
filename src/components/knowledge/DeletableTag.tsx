
import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeletableTagProps {
  tag: string;
  onDelete: (tag: string) => void;
  className?: string;
}

const DeletableTag = ({ tag, onDelete, className }: DeletableTagProps) => {
  return (
    <div 
      className={cn(
        "flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm group relative",
        className
      )}
    >
      <span>{tag}</span>
      <button
        onClick={() => onDelete(tag)}
        className="w-4 h-4 flex items-center justify-center rounded-full hover:bg-primary/20 transition-colors"
        aria-label={`删除标签 ${tag}`}
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};

export default DeletableTag;
