
import React from 'react';
import { Novel } from '@/types/novel';
import NovelCardWithCloudSync from './NovelCardWithCloudSync';
import NovelTitleEditor from './NovelTitleEditor';
import CreateNovelCard from './CreateNovelCard';

interface NovelListProps {
  novels: Novel[];
  onNovelClick: (novel: Novel) => void;
  onCreateClick: () => void;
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
  onCreateClick, 
  searchQuery = '', 
  onEditClick,
  onDeleteClick,
  editingNovelId,
  editTitle = '',
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit
}: NovelListProps) => {
  // 优化小说验证 - 只保留基本验证，减少误删
  const validNovels = novels.filter(novel => {
    // 基本结构检查
    if (!novel || !novel.id || !novel.title) {
      console.log('过滤掉无效小说结构:', novel);
      return false;
    }
    
    // 确保chapters存在且为数组
    if (!Array.isArray(novel.chapters)) {
      console.log('修复章节数组:', novel.title);
      novel.chapters = [];
    }
    
    // 只检查非常明确的大纲标识符 - 减少误判
    const isDefinitelyOutline = (
      novel.hasOwnProperty('rules') && novel.hasOwnProperty('isGeneratedOutline')
    ) || (
      novel.hasOwnProperty('rule_name') && novel.hasOwnProperty('parameters')
    );
    
    if (isDefinitelyOutline) {
      console.log('过滤掉确认的大纲数据:', novel.title);
      return false;
    }
    
    return true;
  });

  console.log('小说过滤结果:', {
    原始数量: novels.length,
    过滤后数量: validNovels.length,
    过滤掉的: novels.length - validNovels.length
  });

  // Filter novels based on search query
  const filteredNovels = validNovels.filter(novel =>
    novel.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    novel.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (filteredNovels.length === 0 && searchQuery) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-4">
          没有找到匹配 "{searchQuery}" 的小说
        </p>
        <CreateNovelCard onClick={onCreateClick} />
      </div>
    );
  }

  if (validNovels.length === 0) {
    return (
      <div className="text-center py-8">
        <CreateNovelCard onClick={onCreateClick} />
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
      {searchQuery === '' && (
        <CreateNovelCard onClick={onCreateClick} />
      )}
    </div>
  );
};

export default NovelList;
