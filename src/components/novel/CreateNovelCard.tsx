
import React from 'react';
import { PlusCircle } from 'lucide-react';

interface CreateNovelCardProps {
  onClick: () => void;
}

const CreateNovelCard = ({ onClick }: CreateNovelCardProps) => {
  return (
    <div
      role="button"
      aria-label="新建小说"
      className="bg-card text-card-foreground rounded-lg border border-dashed border-primary/30 p-5 flex items-center justify-center gap-3 shadow-card hover:shadow-card-hover transition-all cursor-pointer card-3d"
      onClick={onClick}
    >
      <PlusCircle className="h-6 w-6 text-primary" />
      <p className="font-medium text-primary">新建小说</p>
    </div>
  );
};

export default CreateNovelCard;
