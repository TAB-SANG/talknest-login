
import React from 'react';
import NovelCard from './NovelCard';
import CreateNovelCard from './CreateNovelCard';
import { Novel } from '@/contexts/AiContext';

interface NovelListProps {
  novels: Novel[];
  onNovelClick: (id: string) => void;
  onCreateClick: () => void;
  searchQuery: string;
}

const NovelList = ({ novels, onNovelClick, onCreateClick, searchQuery }: NovelListProps) => {
  const filteredNovels = searchQuery
    ? novels.filter(novel => novel.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : novels;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {filteredNovels.map((novel) => (
        <NovelCard key={novel.id} novel={novel} onClick={onNovelClick} />
      ))}

      <CreateNovelCard onClick={onCreateClick} />

      {/* 空状态 */}
      {filteredNovels.length === 0 && searchQuery && (
        <div className="col-span-full text-center py-12">
          <p className="text-muted-foreground">未找到与 "{searchQuery}" 相关的小说</p>
        </div>
      )}
      
      {filteredNovels.length === 0 && !searchQuery && novels.length === 0 && (
        <div className="col-span-full text-center py-12">
          <p className="text-muted-foreground">目前没有小说，点击"新建小说"开始创作</p>
        </div>
      )}
    </div>
  );
};

export default NovelList;
