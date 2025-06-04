
import React from 'react';
import { Novel } from '@/types/novel';
import NovelCardWithCloudSync from './NovelCardWithCloudSync';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import NovelTitleEditor from './NovelTitleEditor';

interface NovelListProps {
  novels: Novel[];
  onNovelClick: (novel: Novel) => void;
  onCreateClick: () => void;
  searchQuery: string;
  onEditClick: (novelId: string) => void;
  onDeleteClick: (novelId: string) => void;
  editingNovelId: string | null;
  editTitle: string;
  onEditTitleChange: (title: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
}

const NovelList = ({ 
  novels, 
  onNovelClick, 
  onCreateClick, 
  searchQuery,
  onEditClick,
  onDeleteClick,
  editingNovelId,
  editTitle,
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit
}: NovelListProps) => {
  // 过滤小说
  const filteredNovels = novels.filter(novel =>
    novel.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (novel.description && novel.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (novels.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            还没有小说
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            开始创建您的第一部小说吧
          </p>
          <Button onClick={onCreateClick} className="gap-2">
            <Plus className="h-4 w-4" />
            创建小说
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {filteredNovels.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">
            没有找到匹配的小说
          </p>
        </div>
      ) : (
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
                  onEdit={() => onEditClick(novel.id)}
                  onDelete={() => onDeleteClick(novel.id)}
                  onView={() => onNovelClick(novel)}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NovelList;
