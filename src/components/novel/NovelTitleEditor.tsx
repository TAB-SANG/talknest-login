
import React, { useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface NovelTitleEditorProps {
  editTitle: string;
  onEditTitleChange: (title: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
}

const NovelTitleEditor = ({
  editTitle,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit
}: NovelTitleEditorProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      toast.error('小说标题不能为空');
      return;
    }
    onSaveEdit();
  };
  
  return (
    <form onSubmit={handleSave} className="flex items-center w-full gap-2">
      <Input
        ref={inputRef}
        value={editTitle}
        onChange={(e) => onEditTitleChange(e.target.value)}
        className="flex-1"
      />
      <Button type="submit" size="icon" variant="ghost">
        <Check className="h-4 w-4" />
      </Button>
      <Button type="button" size="icon" variant="ghost" onClick={onCancelEdit}>
        <X className="h-4 w-4" />
      </Button>
    </form>
  );
};

export default NovelTitleEditor;
