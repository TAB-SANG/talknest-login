import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';
import { Save, Eye, Edit3, FileText, AlertTriangle, ArrowLeft } from 'lucide-react';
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

  // 应用字体和背景设置的样式
  const getContentStyle = () => {
    const baseStyle = {
      fontFamily: fontSettings.fontFamily === 'FangSong' ? "'FangSong', serif" : fontSettings.fontFamily === 'SimSun' ? "'SimSun', serif" : fontSettings.fontFamily === 'Microsoft YaHei' ? "'Microsoft YaHei', sans-serif" : "'Source Han Serif CN', serif",
      fontSize: `${fontSettings.fontSize}px`,
      lineHeight: fontSettings.lineHeight,
      maxWidth: `${fontSettings.lineWidth * 2}px`,
      color: backgroundSettings.darkMode ? '#e5e5e5' : fontSettings.textColor || '#000000',
      fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
      margin: '0 auto',
      padding: '2rem',
      whiteSpace: 'pre-wrap' as const,
      wordBreak: 'break-word' as const,
      minHeight: '200px',
      cursor: isEditing ? 'text' : 'pointer',
      backgroundColor: getBackgroundColor()
    };
    return baseStyle;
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
  return <div className="flex-1 flex flex-col h-full">
      {/* 工具栏 */}
      

      {/* 内容区域 */}
      <div className="flex-1 overflow-hidden" style={getContentStyle()}>
        {isEditing ? (
          <Textarea 
            ref={textareaRef} 
            value={editingContent} 
            onChange={e => onContentChange(e.target.value)} 
            placeholder="请输入章节正文..." 
            className="h-full w-full resize-none border-0 shadow-none focus-visible:ring-0"
            style={{
              fontFamily: fontSettings.fontFamily === 'FangSong' ? "'FangSong', serif" : fontSettings.fontFamily === 'SimSun' ? "'SimSun', serif" : fontSettings.fontFamily === 'Microsoft YaHei' ? "'Microsoft YaHei', sans-serif" : "'Source Han Serif CN', serif",
              fontSize: `${fontSettings.fontSize}px`,
              lineHeight: fontSettings.lineHeight,
              maxWidth: `${fontSettings.lineWidth * 2}px`,
              margin: '0 auto',
              fontWeight: fontSettings.fontWeight ? 'bold' : 'normal',
              color: backgroundSettings.darkMode ? '#e5e5e5' : fontSettings.textColor || '#000000',
              padding: '2rem',
              backgroundColor: getBackgroundColor(),
              outline: 'none'
            }}
          />
        ) : (
          <div 
            onClick={onStartEdit}
            className="h-full overflow-auto"
            style={getContentStyle()}
          >
            {formatContentForDisplay(chapter.content)}
          </div>
        )}
      </div>

      {/* 字数统计 */}
      <div className="p-2 border-t bg-muted/20 text-center">
        <span className="text-sm text-muted-foreground">
          字数：{isEditing ? editingContent.length : chapter.content.length}
        </span>
      </div>
    </div>;
};
export default ChapterContentEditor;