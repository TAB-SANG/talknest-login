
import React from 'react';
import { Novel } from '@/types/novel';
import { Calendar, FileText } from 'lucide-react';

interface NovelStatsProps {
  novel: Novel;
}

const NovelStats: React.FC<NovelStatsProps> = ({ novel }) => {
  const getChapterCount = () => {
    if (!novel.volumes) return 0;
    return novel.volumes.flatMap(v => v.chapters).length;
  };

  const getTotalWordCount = () => {
    if (!novel.volumes) return 0;
    return novel.volumes.flatMap(v => v.chapters).reduce((total, chapter) => {
      return total + (chapter.content?.length || 0);
    }, 0);
  };

  const formatDate = (dateString: string | Date) => {
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      return date.toLocaleDateString('zh-CN');
    } catch (error) {
      return '未知时间';
    }
  };

  return (
    <>
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <FileText className="h-3 w-3 mr-1" />
            <span>{getChapterCount()} 章</span>
          </div>
          <div className="flex items-center">
            <span>{getTotalWordCount().toLocaleString()} 字</span>
          </div>
        </div>
        <div className="flex items-center">
          <Calendar className="h-3 w-3 mr-1" />
          <span>{formatDate(novel.updatedAt)}</span>
        </div>
      </div>
      
      {novel.summary && (
        <div className="text-xs text-gray-600 bg-gray-50 rounded p-2 mt-2">
          <div className="line-clamp-2">
            {novel.summary.substring(0, 100)}...
          </div>
        </div>
      )}
    </>
  );
};

export default NovelStats;
