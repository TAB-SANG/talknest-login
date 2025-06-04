
import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Edit, 
  Trash2, 
  Eye, 
  Calendar, 
  FileText, 
  Cloud,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Novel } from '@/types/novel';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import NovelCloudSync from './NovelCloudSync';

interface NovelCardWithCloudSyncProps {
  novel: Novel;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const NovelCardWithCloudSync = ({ 
  novel, 
  onEdit, 
  onDelete, 
  onView 
}: NovelCardWithCloudSyncProps) => {
  const [showCloudSync, setShowCloudSync] = useState(false);

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { 
        addSuffix: true,
        locale: zhCN 
      });
    } catch {
      return '未知时间';
    }
  };

  const chaptersCount = novel.chapters?.length || 0;
  const totalWords = novel.chapters?.reduce((sum, chapter) => 
    sum + (chapter.content?.length || 0), 0) || 0;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="h-5 w-5 text-blue-500" />
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                {novel.title}
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
              {novel.description || '暂无描述'}
            </p>
          </div>
          
          <div className="flex items-center space-x-1 ml-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="h-8 w-8 p-0"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* 统计信息 */}
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>{formatTime(novel.createdAt)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <FileText className="h-4 w-4" />
              <span>{chaptersCount} 章节</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>{Math.round(totalWords / 1000)}k 字</span>
            </div>
          </div>

          {/* 标签 */}
          {novel.tags && novel.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {novel.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {novel.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{novel.tags.length - 3}
                </Badge>
              )}
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="default"
              size="sm"
              onClick={onView}
              className="flex items-center space-x-1"
            >
              <Eye className="h-4 w-4" />
              <span>查看详情</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCloudSync(!showCloudSync)}
              className="flex items-center space-x-1"
            >
              <Cloud className="h-4 w-4" />
              <span>云端同步</span>
              {showCloudSync ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* 云端同步面板 */}
          {showCloudSync && (
            <div className="border-t pt-3 mt-3">
              <NovelCloudSync 
                novel={novel}
                onUploadSuccess={() => {
                  console.log('小说上传成功');
                  setShowCloudSync(false);
                }}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default NovelCardWithCloudSync;
