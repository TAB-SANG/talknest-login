
import React from 'react';
import { Novel } from '@/types/novel';
import NovelCardWithCloudSync from './NovelCardWithCloudSync';
import NovelTitleEditor from './NovelTitleEditor';
import CreateNovelCard from './CreateNovelCard';

interface NovelListProps {
  novels: Novel[];
  onNovelClick: (novel: Novel) => void;
  searchQuery?: string;
  onEditClick?: (novel: Novel) => void;
  onDeleteClick?: (novelId: string) => void;
  editingNovelId?: string | null;
  editTitle?: string;
  onEditTitleChange?: (title: string) => void;
  onSaveEdit?: () => void;
  onCancelEdit?: () => void;
}

const NovelList = ({ 
  novels, 
  onNovelClick, 
  searchQuery = '', 
  onEditClick,
  onDeleteClick,
  editingNovelId,
  editTitle = '',
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit
}: NovelListProps) => {
  // Filter novels based on search query
  const filteredNovels = novels.filter(novel =>
    novel.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    novel.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (filteredNovels.length === 0 && searchQuery) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          没有找到匹配 "{searchQuery}" 的作品
        </p>
      </div>
    );
  }

  if (novels.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          暂无作品，点击右上角"新建作品"开始创作
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {filteredNovels.map((novel) => (
        <div key={novel.id}>
          {editingNovelId === novel.id ? (
            <NovelTitleEditor
              editTitle={editTitle}
              onEditTitleChange={onEditTitleChange}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
            />
          ) : (
            <NovelCardWithCloudSync
              novel={novel}
              onEdit={() => onEditClick?.(novel)}
              onDelete={() => onDeleteClick?.(novel.id)}
              onView={() => onNovelClick(novel)}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default NovelList;
