import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Save, Edit3, X, Undo2, Redo2, Type } from 'lucide-react';
import { toast } from 'sonner';

interface SimpleWritingInterfaceProps {
  chapter: {
    id: string;
    title: string;
    content: string;
  } | null;
  isEditing: boolean;
  editingTitle: string;
  editingContent: string;
  hasUnsavedChanges: boolean;
  backgroundSettings: {
    darkMode: boolean;
    theme: string;
  };
  fontSettings: {
    fontFamily: string;
    fontSize: number;
    lineHeight: number;
    lineWidth: number;
    textColor: string;
  };
  onStartEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onFormat: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const SimpleWritingInterface: React.FC<SimpleWritingInterfaceProps> = ({
  chapter,
  isEditing,
  editingTitle,
  editingContent,
  hasUnsavedChanges,
  backgroundSettings,
  fontSettings,
  onStartEdit,
  onSave,
  onCancel,
  onTitleChange,
  onContentChange,
  onUndo,
  onRedo,
  onFormat,
  canUndo,
  canRedo
}) => {
  const [wordCount, setWordCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 计算字数
  useEffect(() => {
    const content = isEditing ? editingContent : (chapter?.content || '');
    setWordCount(content.replace(/\s/g, '').length);
  }, [editingContent, chapter?.content, isEditing]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditing) {
        if (e.ctrlKey && e.key === 's') {
          e.preventDefault();
          onSave();
        } else if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          if (canUndo) onUndo();
        } else if ((e.ctrlKey && e.shiftKey && e.key === 'Z') || (e.ctrlKey && e.key === 'y')) {
          e.preventDefault();
          if (canRedo) onRedo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, onSave, onUndo, onRedo, canUndo, canRedo]);

  // 退出提醒
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isEditing && hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isEditing, hasUnsavedChanges]);

  // 获取背景颜色 - 确保与工具栏选择的背景色一致
  const getBackgroundColor = () => {
    if (backgroundSettings.darkMode) {
      return 'hsl(var(--background))';
    }
    
    switch (backgroundSettings.theme) {
      case '海蓝灰': return '#e0f2fe';
      case '护眼绿': return '#f0fdf4';
      case '米黄色': return '#fefce8';
      case '浅粉色': return '#fdf2f8';
      case '淡紫色': return '#faf5ff';
      case '纯白色': return '#ffffff';
      default: return '#ffffff';
    }
  };

  // 获取文字颜色
  const getTextColor = () => {
    return backgroundSettings.darkMode ? 'hsl(var(--foreground))' : fontSettings.textColor;
  };

  // 格式化显示内容
  const formatContentForDisplay = (content: string) => {
    if (!content) return '';
    
    return content.split('\n').map(line => {
      if (line.trim() === '') return '';
      if (!line.startsWith('　　')) {
        return `　　${line}`;
      }
      return line;
    }).join('\n');
  };

  // 编辑器样式
  const getEditorStyle = () => ({
    fontFamily: fontSettings.fontFamily,
    fontSize: `${fontSettings.fontSize}px`,
    lineHeight: fontSettings.lineHeight,
    color: getTextColor(),
    backgroundColor: getBackgroundColor(),
    maxWidth: `${fontSettings.lineWidth}px`,
    margin: '0 auto',
    padding: '20px',
  });

  if (!chapter && !isEditing) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p className="text-lg">请选择一个章节开始写作</p>
          <p className="text-sm mt-2">在左侧选择或创建新的章节</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* 工具栏 */}
      <Card className="mx-4 mt-4 p-3 border-none shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-medium">
              {isEditing 
                ? `编辑：${editingTitle.replace(/^第\d+章\s+/, '') || '未命名章节'}` 
                : `${chapter?.title || ''}` 
              }
            </h2>
            <span className="text-sm text-muted-foreground">
              {wordCount} 字
            </span>
            {hasUnsavedChanges && (
              <span className="text-sm text-orange-500">● 未保存</span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button size="sm" onClick={onSave} disabled={!hasUnsavedChanges}>
                  <Save className="w-4 h-4 mr-1" />
                  保存
                </Button>
                <Button size="sm" variant="outline" onClick={onCancel}>
                  <X className="w-4 h-4 mr-1" />
                  取消
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={onUndo} 
                  disabled={!canUndo}
                >
                  <Undo2 className="w-4 h-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={onRedo} 
                  disabled={!canRedo}
                >
                  <Redo2 className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={onFormat}>
                  <Type className="w-4 h-4 mr-1" />
                  格式
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={onStartEdit}>
                <Edit3 className="w-4 h-4 mr-1" />
                编辑
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* 写作区域 - 使用选择的背景色 */}
      <div 
        className="flex-1 mx-4 my-4 overflow-hidden rounded-lg border"
        style={{ backgroundColor: getBackgroundColor() }}
      >
        <Card className="h-full border-none shadow-none" style={{ backgroundColor: getBackgroundColor() }}>
        {isEditing ? (
          <div className="h-full flex flex-col" style={{ backgroundColor: getBackgroundColor() }}>
            {/* 标题编辑 */}
            <div className="p-4 border-b" style={{ backgroundColor: getBackgroundColor() }}>
              <Input
                value={editingTitle}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="输入章节标题..."
                className="text-lg font-medium border-none shadow-none bg-transparent"
                style={{ 
                  backgroundColor: getBackgroundColor(),
                  color: getTextColor()
                }}
              />
            </div>
            
            {/* 内容编辑 - 确保背景色正确应用 */}
            <Textarea
              ref={textareaRef}
              value={editingContent}
              onChange={(e) => onContentChange(e.target.value)}
              placeholder="开始写作..."
              className="flex-1 border-none resize-none focus:ring-0 focus:border-none"
              style={{
                ...getEditorStyle(),
                backgroundColor: getBackgroundColor()
              }}
            />
          </div>
        ) : (
          <div 
            className="h-full overflow-auto p-6"
            style={{
              ...getEditorStyle(),
              backgroundColor: getBackgroundColor()
            }}
          >
            <h1 className="text-xl font-bold mb-6 text-center" style={{ color: getTextColor() }}>
              {chapter?.title}
            </h1>
            <div className="whitespace-pre-wrap leading-relaxed" style={{ color: getTextColor() }}>
              {formatContentForDisplay(chapter?.content || '')}
            </div>
          </div>
        )}
        </Card>
      </div>
    </div>
  );
};

export default SimpleWritingInterface;