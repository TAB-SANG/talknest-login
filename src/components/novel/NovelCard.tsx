
import React from 'react';
import { FolderIcon } from 'lucide-react';
import { Novel } from '@/types/novel';

interface NovelCardProps {
  novel: Novel;
  onClick: (id: string) => void;
}

const NovelCard = ({ novel, onClick }: NovelCardProps) => {
  return (
    <div
      className="bg-white rounded-lg shadow-sm border p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer card-3d"
      onClick={(e) => {
        // 只有在直接点击卡片时才触发onClick事件
        // 检查点击的元素是否是卡片本身或卡片内的不是按钮的元素
        if (e.currentTarget === e.target || 
            (e.target instanceof Element && 
             e.currentTarget.contains(e.target) && 
             !e.target.closest('button'))) {
          onClick(novel.id);
        }
      }}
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
