
import React from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Edit, Trash2, Check, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface FileItemProps {
  id: string;
  name: string;
  isSelected: boolean;
  createdAt: string;
  isEditing: boolean;
  newFileName: string;
  onSelect: () => void;
  onEditClick?: (e: React.MouseEvent) => void;
  onRenameClick?: (e: React.MouseEvent) => void;
  onDeleteClick: (e: React.MouseEvent) => void;
  onFileNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRenameSubmit: () => void;
  onRenameCancel: () => void;
}

export const FileItem: React.FC<FileItemProps> = ({
  id,
  name,
  isSelected,
  createdAt,
  isEditing,
  newFileName,
  onSelect,
  onEditClick,
  onRenameClick,
  onDeleteClick,
  onFileNameChange,
  onRenameSubmit,
  onRenameCancel
}) => {
  const date = new Date(createdAt);
  const formattedDate = format(date, 'yyyy-MM-dd HH:mm');

  // 如果正在编辑，显示编辑界面
  if (isEditing) {
    return (
      <li className={cn(
        "relative flex items-center p-2 rounded-md hover:bg-accent group",
        isSelected ? "bg-accent" : ""
      )}>
        <div className="flex-1 mr-10">
          <Input
            value={newFileName}
            onChange={onFileNameChange}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') onRenameSubmit();
              if (e.key === 'Escape') onRenameCancel();
            }}
            className="h-8 text-sm"
          />
        </div>
        <div className="absolute right-2 flex items-center space-x-1">
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-7 w-7" 
            onClick={onRenameSubmit}
          >
            <Check className="h-4 w-4 text-green-500" />
          </Button>
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-7 w-7" 
            onClick={onRenameCancel}
          >
            <X className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      </li>
    );
  }

  // 常规显示
  return (
    <li 
      className={cn(
        "relative flex items-center p-2 rounded-md hover:bg-accent group cursor-pointer",
        isSelected ? "bg-accent" : ""
      )}
      onClick={onSelect}
    >
      <FileText className="h-4 w-4 mr-2 flex-shrink-0 text-primary" />
      <div className="flex-1 overflow-hidden">
        <div className="font-medium truncate">{name}</div>
        <div className="text-xs text-muted-foreground">
          {formattedDate}
        </div>
      </div>
      <div className="opacity-0 group-hover:opacity-100 absolute right-2 flex items-center space-x-1">
        {onEditClick && (
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-7 w-7" 
            onClick={onEditClick}
          >
            <Edit className="h-3.5 w-3.5 text-blue-500" />
          </Button>
        )}
        {onRenameClick && (
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-7 w-7" 
            onClick={onRenameClick}
          >
            <Edit className="h-3.5 w-3.5 text-yellow-500" />
          </Button>
        )}
        <Button 
          size="icon" 
          variant="ghost" 
          className="h-7 w-7" 
          onClick={onDeleteClick}
        >
          <Trash2 className="h-3.5 w-3.5 text-red-500" />
        </Button>
      </div>
    </li>
  );
};

interface TagItemProps {
  tag: string;
  onDelete: (tag: string) => void;
}

export const TagItem: React.FC<TagItemProps> = ({ tag, onDelete }) => {
  return (
    <div className="flex items-center bg-primary/10 text-primary rounded-full px-3 py-1 text-sm">
      <span className="mr-1">{tag}</span>
      <button 
        onClick={() => onDelete(tag)} 
        className="text-primary/70 hover:text-primary"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};
