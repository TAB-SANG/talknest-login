import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, X, FileText } from 'lucide-react';

interface Chapter {
  id: string;
  title: string;
  content: string;
}

interface ChapterEditorProps {
  chapter: Chapter | null;
  isEditing: boolean;
  editingTitle: string;
  editingContent: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onStartEdit: () => void;
}

export const ChapterEditor: React.FC<ChapterEditorProps> = ({
  chapter,
  isEditing,
  editingTitle,
  editingContent,
  onTitleChange,
  onContentChange,
  onSave,
  onCancel,
  onStartEdit
}) => {
  if (!chapter && !isEditing) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center text-muted-foreground">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium mb-2">选择一个章节开始编辑</p>
          <p className="text-sm">在左侧选择章节或创建新章节</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* 编辑器头部 */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isEditing ? (
            <Input
              value={editingTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              className="text-lg font-medium"
              placeholder="章节标题"
            />
          ) : (
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-medium">{chapter?.title || '未命名章节'}</h2>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button onClick={onSave} size="sm">
                <Save className="w-4 h-4 mr-2" />
                保存
              </Button>
              <Button variant="outline" onClick={onCancel} size="sm">
                <X className="w-4 h-4 mr-2" />
                取消
              </Button>
            </>
          ) : (
            <Button onClick={onStartEdit} size="sm">
              编辑
            </Button>
          )}
        </div>
      </div>

      {/* 编辑器内容 */}
      <div className="flex-1 p-4">
        {isEditing ? (
          <Textarea
            value={editingContent}
            onChange={(e) => onContentChange(e.target.value)}
            className="w-full h-full resize-none border-none shadow-none focus:ring-0 text-base leading-relaxed"
            placeholder="开始书写你的故事..."
            style={{
              fontFamily: 'inherit',
              minHeight: 'calc(100vh - 200px)'
            }}
          />
        ) : (
          <div className="h-full overflow-y-auto">
            <div 
              className="whitespace-pre-wrap text-base leading-relaxed"
              style={{ fontFamily: 'inherit' }}
            >
              {chapter?.content || '这个章节还没有内容，点击"编辑"开始书写。'}
            </div>
          </div>
        )}
      </div>

      {/* 底部状态栏 */}
      <div className="p-2 border-t text-xs text-muted-foreground flex justify-between">
        <span>
          字数: {isEditing ? editingContent.length : (chapter?.content.length || 0)}
        </span>
        <span>
          {isEditing ? '编辑模式' : '阅读模式'}
        </span>
      </div>
    </div>
  );
};