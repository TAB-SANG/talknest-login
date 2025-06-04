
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
  ChevronUp,
  Settings
} from 'lucide-react';
import { OutlineFile } from '@/types/outline';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import OutlineCloudSync from './OutlineCloudSync';

interface OutlineCardWithCloudSyncProps {
  outline: OutlineFile;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

const OutlineCardWithCloudSync = ({ 
  outline, 
  onEdit, 
  onDelete, 
  onView 
}: OutlineCardWithCloudSyncProps) => {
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

  const isGeneratedOutline = outline.isGeneratedOutline;
  const hasContent = outline.content || outline.outlineContent;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {isGeneratedOutline ? (
                <FileText className="h-5 w-5 text-purple-500" />
              ) : (
                <Settings className="h-5 w-5 text-blue-500" />
              )}
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                {outline.name}
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {isGeneratedOutline 
                ? `生成的大纲 ${hasContent ? '(有内容)' : '(规则模板)'}` 
                : `${outline.rules.length} 条规则`
              }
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
              <span>{formatTime(outline.createdAt)}</span>
            </div>
          </div>

          {/* 类型标签 */}
          <div className="flex gap-1">
            <Badge variant={isGeneratedOutline ? "default" : "secondary"} className="text-xs">
              {isGeneratedOutline ? "生成的大纲" : "大纲规则"}
            </Badge>
            {outline.isCloudFile && (
              <Badge variant="outline" className="text-xs">
                云端文件
              </Badge>
            )}
          </div>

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
              <OutlineCloudSync 
                rules={outline.rules}
                fileName={outline.name}
                generatedOutline={outline.content || outline.outlineContent}
                onUploadSuccess={() => {
                  console.log('大纲上传成功');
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

export default OutlineCardWithCloudSync;
