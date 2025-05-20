
import React from 'react';
import { X, Edit, Trash2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// File item component for the sidebar
export interface FileItemProps {
  id: string;
  name: string;
  isSelected: boolean;
  createdAt: string;
  isEditing: boolean;
  newFileName: string;
  onSelect: () => void;
  onEditClick: (e: React.MouseEvent) => void;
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
  onDeleteClick,
  onFileNameChange,
  onRenameSubmit,
  onRenameCancel
}) => {
  return (
    <li 
      key={id}
      className={`rounded-md p-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors ${
        isSelected ? 'bg-accent text-accent-foreground' : ''
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between">
        {isEditing ? (
          <Input
            value={newFileName}
            onChange={onFileNameChange}
            onBlur={onRenameSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onRenameSubmit();
              if (e.key === 'Escape') onRenameCancel();
            }}
            autoFocus
            className="h-6 text-xs py-0 px-1"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="flex items-center gap-2 flex-1 truncate">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 truncate" onDoubleClick={onEditClick}>
              {name}
            </span>
          </div>
        )}
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 opacity-50 hover:opacity-100"
            onClick={onEditClick}
            title="编辑文件名称"
          >
            <Edit className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 opacity-50 hover:opacity-100"
            onClick={onDeleteClick}
            title="删除文件"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <div className="mt-1 text-xs text-muted-foreground">
        {new Date(createdAt).toLocaleDateString()}
      </div>
    </li>
  );
};

// Tag component for handling tags in the editing interface
export interface TagItemProps {
  tag: string;
  onDelete: (tag: string) => void;
}

export const TagItem: React.FC<TagItemProps> = ({ tag, onDelete }) => {
  return (
    <div className="flex items-center bg-primary/10 text-primary rounded-full px-3 py-1 text-sm">
      <span>{tag}</span>
      <button
        onClick={() => onDelete(tag)}
        className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-primary/20"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};
