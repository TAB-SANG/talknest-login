import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { 
  Save, 
  Eye, 
  Edit3, 
  FileText, 
  AlertTriangle,
  ArrowLeft
} from 'lucide-react';
import { NovelChapter } from '@/types/novel';
import { toast } from 'sonner';

interface ChapterContentEditorProps {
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
}

const ChapterContentEditor: React.FC<ChapterContentEditorProps> = ({
  chapter,
  isEditing,
  editingContent,
  onContentChange,
  onSave,
  onStartEdit,
  onCancelEdit,
  hasUnsavedChanges,
  fontSettings,
  backgroundSettings
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 处理保存快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (isEditing && hasUnsavedChanges) {
          onSave();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, hasUnsavedChanges, onSave]);

  // 格式化显示内容
  const formatContentForDisplay = (content: string) => {
    if (!content || content.trim() === '') {
      return '暂无内容，点击编辑按钮开始写作...';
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

  // 应用字体和背景设置的样式
  const getContentStyle = () => {
    const baseStyle = {
      fontFamily: fontSettings.fontFamily === 'FangSong' ? "'FangSong', serif" : 
                   fontSettings.fontFamily === 'SimSun' ? "'SimSun', serif" :
                   fontSettings.fontFamily === 'Microsoft YaHei' ? "'Microsoft YaHei', sans-serif" :
                   "'Source Han Serif CN', serif",
      fontSize: `${fontSettings.fontSize}px`,
      lineHeight: fontSettings.lineHeight,
      maxWidth: `${fontSettings.lineWidth}px`,
      color: backgroundSettings.darkMode ? '#e5e5e5' : fontSettings.textColor || '#000000',
      fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
      margin: '0 auto',
      padding: '2rem',
      whiteSpace: 'pre-wrap' as const,
      wordBreak: 'break-word' as const
    };

    // 背景主题
    let backgroundColor = '#ffffff';
    if (backgroundSettings.darkMode) {
      backgroundColor = '#1a1a1a';
    } else if (backgroundSettings.theme === '护眼绿') {
      backgroundColor = '#c7edcc';
    } else if (backgroundSettings.theme === '海蓝灰') {
      backgroundColor = '#f0f8ff';
    } else if (backgroundSettings.theme === '羊皮纸') {
      backgroundColor = '#fdf6e3';
    }

    return {
      ...baseStyle,
      backgroundColor
    };
  };

  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      e.returnValue = '您有未保存的更改，确定要离开吗？';
    }
  };

  useEffect(() => {
    if (isEditing && hasUnsavedChanges) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [isEditing, hasUnsavedChanges]);

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* 工具栏 */}
      <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-muted-foreground" />
          <h2 className="font-semibold">{chapter.title}</h2>
          {hasUnsavedChanges && (
            <div className="flex items-center gap-1 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">未保存</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onCancelEdit}
                disabled={!hasUnsavedChanges}
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                取消
              </Button>
              <Button 
                size="sm" 
                onClick={onSave}
                disabled={!hasUnsavedChanges}
              >
                <Save className="w-4 h-4 mr-1" />
                保存 (Ctrl+S)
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

      {/* 内容区域 */}
      <div className="flex-1 overflow-hidden">
        {isEditing ? (
          <div className="h-full p-4">
            <Textarea
              ref={textareaRef}
              value={editingContent}
              onChange={(e) => onContentChange(e.target.value)}
              placeholder="请输入章节正文..."
              className="h-full resize-none border-0 shadow-none focus-visible:ring-0 p-0"
              style={{
                fontFamily: fontSettings.fontFamily === 'FangSong' ? "'FangSong', serif" : 
                           fontSettings.fontFamily === 'SimSun' ? "'SimSun', serif" :
                           fontSettings.fontFamily === 'Microsoft YaHei' ? "'Microsoft YaHei', sans-serif" :
                           "'Source Han Serif CN', serif",
                fontSize: `${fontSettings.fontSize}px`,
                lineHeight: fontSettings.lineHeight,
                maxWidth: `${fontSettings.lineWidth}px`,
                margin: '0 auto',
                fontWeight: fontSettings.fontWeight ? 'bold' : 'normal'
              }}
            />
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div style={getContentStyle()}>
              {formatContentForDisplay(chapter.content)}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* 字数统计 */}
      <div className="p-2 border-t bg-muted/20 text-center">
        <span className="text-sm text-muted-foreground">
          字数：{isEditing ? editingContent.length : chapter.content.length}
        </span>
      </div>
    </div>
  );
};

export default ChapterContentEditor;