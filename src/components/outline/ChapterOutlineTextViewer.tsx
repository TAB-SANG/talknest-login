import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Edit, 
  Save, 
  X, 
  Download,
  Clock,
  Hash,
  FileText
} from 'lucide-react';
import { ChapterOutlineFile } from '@/types/outline';

interface ChapterOutlineTextViewerProps {
  file: ChapterOutlineFile | null;
  onUpdateTextContent: (fileId: string, textContent: string) => void;
  onRename: (fileId: string, newName: string) => void;
  onExport: (fileId: string) => void;
}

const ChapterOutlineTextViewer: React.FC<ChapterOutlineTextViewerProps> = ({
  file,
  onUpdateTextContent,
  onRename,
  onExport
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedContent, setEditedContent] = useState('');

  useEffect(() => {
    if (file) {
      setEditedName(file.name);
      setEditedContent(file.textContent || '');
    }
  }, [file]);

  if (!file) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">选择章纲文件</h3>
          <p>从左侧选择一个章纲文件来查看详细内容</p>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    if (editedContent.trim()) {
      onUpdateTextContent(file.id, editedContent);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditedContent(file.textContent || '');
    setIsEditing(false);
  };

  const handleNameSave = () => {
    if (editedName.trim() && editedName !== file.name) {
      onRename(file.id, editedName.trim());
    }
    setEditingName(false);
  };

  const handleNameCancel = () => {
    setEditedName(file.name);
    setEditingName(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  const contentText = file.textContent || '暂无内容';

  return (
    <div className="h-full flex flex-col">
      {/* 文件信息头部 */}
      <div className="p-6 border-b bg-muted/20 flex-shrink-0">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            {editingName ? (
              <div className="space-y-2">
                <Input
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="text-xl font-bold"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleNameSave();
                    } else if (e.key === 'Escape') {
                      handleNameCancel();
                    }
                  }}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleNameSave}>
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleNameCancel}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold">{file.name}</h2>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingName(true)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Hash className="h-4 w-4" />
                    <span>{file.totalChapters} 章节</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>更新于 {formatDate(file.updatedAt)}</span>
                  </div>
                  {file.sourceOutlineName && (
                    <Badge variant="secondary">
                      来源: {file.sourceOutlineName}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {!editingName && (
            <div className="flex gap-2 ml-4">
              {isEditing ? (
                <>
                  <Button onClick={handleSave}>
                    <Save className="h-4 w-4 mr-2" />
                    保存
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="h-4 w-4 mr-2" />
                    取消
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    编辑
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onExport(file.id)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    导出
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 p-6 min-h-0 overflow-hidden">
        {isEditing ? (
          <Textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="w-full h-full min-h-[400px] resize-none font-mono text-sm"
            placeholder="请输入章纲内容..."
          />
        ) : (
          <ScrollArea className="h-full w-full rounded-md border">
            <div className="p-4 whitespace-pre-wrap text-sm leading-relaxed font-mono">
              {contentText}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
};

export default ChapterOutlineTextViewer;