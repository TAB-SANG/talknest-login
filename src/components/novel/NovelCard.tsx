
import React from 'react';
import { FolderIcon } from 'lucide-react';
import { Novel } from '@/types/novel';

interface NovelCardProps {
  novel: Novel;
  onClick: (id: string) => void;
}

const NovelCard = ({ novel, onClick }: NovelCardProps) => {
  const handleClick = () => {
    console.log('NovelCard clicked, novelId:', novel.id);
    onClick(novel.id);
  };

  return (
    <div
      className="bg-white rounded-lg shadow-sm border p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer card-3d"
      onClick={handleClick}
    >
      <FolderIcon className="h-16 w-16 text-yellow-400 mb-4" />
      <p className="text-center font-medium truncate w-full">{novel.title}</p>
      <p className="text-xs text-muted-foreground mt-1">
        {novel.chapters.length} 章节
      </p>
    </div>
  );
};

export default NovelCard;
