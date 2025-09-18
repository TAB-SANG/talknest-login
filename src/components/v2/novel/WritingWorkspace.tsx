import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Save, Edit3, Eye, FileText, Type, Wand2, Undo2, Redo2, AlertCircle } from 'lucide-react';
import { NovelChapter } from '@/types/novel';
import { toast } from 'sonner';

interface WritingWorkspaceProps {
  chapter: NovelChapter;
  isEditing: boolean;
  editingContent: string;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  hasUnsavedChanges: boolean;
  fontSettings: any;
  backgroundSettings: any;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onFormatContent?: () => void;
}

const WritingWorkspace: React.FC<WritingWorkspaceProps> = ({
  chapter,
  isEditing,
  editingContent,
  onContentChange,
  onSave,
  onStartEdit,
  onCancelEdit,
  hasUnsavedChanges,
  fontSettings,
  backgroundSettings,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onFormatContent
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [wordCount, setWordCount] = useState(0);

  // 实时字数统计
  useEffect(() => {
    const content = isEditing ? editingContent : chapter.content;
    setWordCount(content.length);
  }, [editingContent, chapter.content, isEditing]);

  // 保存快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (isEditing && hasUnsavedChanges) {
          onSave();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo && onUndo) {
          onUndo();
        }
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (canRedo && onRedo) {
          onRedo();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, hasUnsavedChanges, onSave, canUndo, canRedo, onUndo, onRedo]);

  // 离开页面提醒
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '您有未保存的更改，确定要离开吗？';
      }
    };

    if (isEditing && hasUnsavedChanges) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [isEditing, hasUnsavedChanges]);

  // 获取背景颜色
  const getBackgroundColor = () => {
    if (backgroundSettings.darkMode) {
      return '#1a1a1a';
    } else if (backgroundSettings.theme === '护眼绿') {
      return '#c7edcc';
    } else if (backgroundSettings.theme === '海蓝灰') {
      return '#f0f8ff';
    } else if (backgroundSettings.theme === '羊皮纸') {
      return '#fdf6e3';
    }
    return '#ffffff';
  };

  // 获取文本颜色
  const getTextColor = () => {
    return backgroundSettings.darkMode ? '#e5e5e5' : fontSettings.textColor || '#000000';
  };

  // 格式化显示内容
  const formatContentForDisplay = (content: string) => {
    if (!content || content.trim() === '') {
      return '点击开始写作...';
    }

    // 处理段落缩进和换行
    const lines = content.split('\n');
    return lines.map(line => {
      if (line.trim() === '') return '';
      if (!line.startsWith('　　')) {
        return '　　' + line.trim();
      }
      return line;
    }).join('\n');
  };

  // 获取编辑器样式
  const getEditorStyle = () => ({
    fontFamily: fontSettings.fontFamily === 'FangSong' ? "'FangSong', serif" : 
                fontSettings.fontFamily === 'SimSun' ? "'SimSun', serif" : 
                fontSettings.fontFamily === 'Microsoft YaHei' ? "'Microsoft YaHei', sans-serif" : 
                "'Source Han Serif CN', serif",
    fontSize: `${fontSettings.fontSize}px`,
    lineHeight: fontSettings.lineHeight,
    maxWidth: `${fontSettings.lineWidth * 2}px`,
    margin: '0 auto',
    fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
    color: getTextColor(),
    backgroundColor: getBackgroundColor(),
    padding: '2rem',
    border: 'none',
    outline: 'none',
    whiteSpace: 'pre-wrap' as const,
    wordBreak: 'break-word' as const,
    minHeight: '500px',
    width: '100%',
    cursor: isEditing ? 'text' : 'pointer'
  });

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* 工具栏 */}
      <Card className="mb-4 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{chapter.title}</CardTitle>
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  {onUndo && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onUndo}
                      disabled={!canUndo}
                      className="gap-1"
                    >
                      <Undo2 className="w-4 h-4" />
                      撤销
                    </Button>
                  )}
                  {onRedo && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onRedo}
                      disabled={!canRedo}
                      className="gap-1"
                    >
                      <Redo2 className="w-4 h-4" />
                      重做
                    </Button>
                  )}
                  {onFormatContent && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onFormatContent}
                      className="gap-1"
                    >
                      <Wand2 className="w-4 h-4" />
                      一键排版
                    </Button>
                  )}
                  <Button
                    variant="default"
                    size="sm"
                    onClick={onSave}
                    disabled={!hasUnsavedChanges}
                    className="gap-1"
                  >
                    <Save className="w-4 h-4" />
                    保存 (Ctrl+S)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onCancelEdit}
                    className="gap-1"
                  >
                    取消
                  </Button>
                </>
              ) : (
                <Button
                  variant="default"
                  size="sm"
                  onClick={onStartEdit}
                  className="gap-1"
                >
                  <Edit3 className="w-4 h-4" />
                  开始写作
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <FileText className="w-4 h-4" />
                字数：{wordCount}
              </span>
              {hasUnsavedChanges && (
                <span className="flex items-center gap-1 text-orange-600">
                  <AlertCircle className="w-4 h-4" />
                  未保存
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span>模式：{isEditing ? '编辑' : '阅读'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 写作区域 */}
      <Card className="flex-1 overflow-hidden shadow-sm">
        <CardContent className="p-0 h-full">
          <div 
            className="h-full"
            style={{ 
              backgroundColor: getBackgroundColor(),
              borderRadius: '8px'
            }}
          >
            {isEditing ? (
              <Textarea 
                ref={textareaRef}
                value={editingContent}
                onChange={(e) => onContentChange(e.target.value)}
                placeholder="开始写下您的故事..."
                className="resize-none border-0 shadow-none focus-visible:ring-0 h-full"
                style={getEditorStyle()}
              />
            ) : (
              <div 
                onClick={onStartEdit}
                className="h-full overflow-auto p-8 cursor-pointer hover:bg-opacity-95 transition-colors"
                style={getEditorStyle()}
              >
                {formatContentForDisplay(chapter.content)}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WritingWorkspace;