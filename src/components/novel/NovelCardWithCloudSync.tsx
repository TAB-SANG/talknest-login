
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Eye, Calendar, FileText } from 'lucide-react';
import { Novel } from '@/types/novel';

interface NovelCardWithCloudSyncProps {
  novel: Novel;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const NovelCardWithCloudSync = ({ novel, onEdit, onDelete, onView }: NovelCardWithCloudSyncProps) => {
  const formatDate = (dateString: string | Date) => {
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      return date.toLocaleDateString('zh-CN');
    } catch (error) {
      return '未知时间';
    }
  };

  const getChapterCount = () => {
    if (!novel.chapters) return 0;
    return novel.chapters.length;
  };

  const getTotalWordCount = () => {
    if (!novel.chapters) return 0;
    return novel.chapters.reduce((total, chapter) => {
      return total + (chapter.content?.length || 0);
    }, 0);
  };

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onView}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg truncate">{novel.title}</CardTitle>
            <CardDescription className="mt-1 text-sm">
              {novel.description || '暂无描述'}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-1 ml-2" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" onClick={onView} title="查看详情">
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onEdit} title="编辑标题">
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onDelete} title="删除小说">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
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
      </CardContent>
    </Card>
  );
};

export default NovelCardWithCloudSync;
