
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
  // 严格过滤小说，确保绝对不显示大纲数据
  const validNovels = novels.filter(novel => {
    // 基本小说结构检查
    if (!novel || !novel.id || !novel.title || !Array.isArray(novel.chapters)) {
      return false;
    }
    
    // 检查是否包含大纲相关属性
    const outlineProps = [
      'rules', 'isGeneratedOutline', 'outlineContent', 'rule_name',
      'parameters', 'explanation', 'purpose', 'chapter_cycle'
    ];
    
    if (outlineProps.some(prop => (novel as any)[prop] !== undefined)) {
      console.log('过滤掉包含大纲属性的项目:', novel.title);
      return false;
    }
    
    // 检查标题是否包含大纲关键词
    const title = novel.title.toLowerCase();
    if (title.includes('大纲') || title.includes('outline') || title.includes('规则')) {
      console.log('过滤掉包含大纲关键词的项目:', novel.title);
      return false;
    }
    
    return true;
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
