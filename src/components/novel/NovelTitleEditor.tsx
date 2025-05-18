
import React, { useRef, useEffect } from 'react';
import { Novel } from '@/types/novel';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface NovelTitleEditorProps {
  novel: Novel;
  editTitle: string;
  onEditTitleChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

const NovelTitleEditor = ({
  novel,
  editTitle,
  onEditTitleChange,
  onSave,
  onCancel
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
    onSave();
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
      <Button type="button" size="icon" variant="ghost" onClick={onCancel}>
        <X className="h-4 w-4" />
      </Button>
    </form>
  );
};

export default NovelTitleEditor;
