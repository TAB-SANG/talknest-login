
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderIcon, PlusCircle } from 'lucide-react';
import { useAi } from '@/contexts/AiContext';
import { CreateNovelDialog } from './CreateNovelDialog';

interface NovelGridProps {
  searchQuery: string;
}

export function NovelGrid({ searchQuery }: NovelGridProps) {
  const navigate = useNavigate();
  const { novels, selectNovel } = useAi();

  const filteredNovels = searchQuery
    ? novels.filter(novel => novel.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : novels;

  const handleNovelClick = (novelId: string) => {
    selectNovel(novelId);
    navigate(`/novel-editor/detail/${novelId}`);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {filteredNovels.map((novel) => (
        <div
          key={novel.id}
          className="bg-white rounded-lg shadow-sm border p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer"
          onClick={() => handleNovelClick(novel.id)}
        >
          <FolderIcon className="h-16 w-16 text-yellow-400 mb-4" />
          <p className="text-center font-medium truncate w-full">{novel.title}</p>
        </div>
      ))}

      {/* 新建小说卡片 */}
      <div
        className="bg-purple-50 rounded-lg shadow-sm border border-dashed border-purple-200 p-6 flex flex-col items-center justify-center hover:shadow-md transition-all cursor-pointer"
        onClick={() => document.querySelector<HTMLButtonElement>('[data-create-novel]')?.click()}
      >
        <PlusCircle className="h-16 w-16 text-purple-400 mb-4" />
        <p className="text-center font-medium text-purple-600">新建小说</p>
      </div>

      {/* 空状态 */}
      {filteredNovels.length === 0 && searchQuery && (
        <div className="text-center py-12 col-span-full">
          <p className="text-muted-foreground">未找到与 "{searchQuery}" 相关的小说</p>
        </div>
      )}
    </div>
  );
}
