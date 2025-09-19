import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Save, X, FileText } from 'lucide-react';

interface Chapter {
  id: string;
  title: string;
  content: string;
}

interface ChapterEditorProps {
  chapter: Chapter | null;
  onSave: (id: string, title: string, content: string) => void;
  onCancel: () => void;
  onStartEditing: (id: string) => void;
  isEditing: boolean;
}

export const ChapterEditor: React.FC<ChapterEditorProps> = ({
  chapter,
  onSave,
  onCancel,
  onStartEditing,
  isEditing
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (chapter) {
      setTitle(chapter.title);
      setContent(chapter.content);
    }
  }, [chapter]);

  const handleSave = () => {
    if (chapter && title.trim()) {
      onSave(chapter.id, title, content);
    }
  };

  if (!chapter) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4" />
          <p>请选择一个章节开始编辑</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {isEditing ? (
        <>
          <div className="p-4 border-b bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="章节标题"
                className="flex-1"
              />
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={!title.trim()}
              >
                <Save className="h-3 w-3 mr-1" />
                保存
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
              >
                <X className="h-3 w-3 mr-1" />
                取消
              </Button>
            </div>
          </div>
          
          <div className="flex-1 p-4">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请输入章节内容..."
              className="w-full h-full resize-none"
              style={{ minHeight: 'calc(100vh - 200px)' }}
            />
          </div>
        </>
      ) : (
        <>
          <div className="p-4 border-b bg-card">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{chapter.title}</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStartEditing(chapter.id)}
              >
                编辑
              </Button>
            </div>
          </div>
          
          <ScrollArea className="flex-1 p-4">
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
              {chapter.content || '此章节暂无内容'}
            </div>
          </ScrollArea>
        </>
      )}
    </div>
  );
};