import React, { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';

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
  const [titleEditing, setTitleEditing] = useState(false);
  const [contentEditing, setContentEditing] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 获取背景颜色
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

  // 处理标题点击
  const handleTitleClick = () => {
    if (!isEditing) {
      onStartEdit();
    }
    setTitleEditing(true);
    setTimeout(() => titleRef.current?.focus(), 0);
  };

  // 处理内容点击
  const handleContentClick = () => {
    if (!isEditing) {
      onStartEdit();
    }
    setContentEditing(true);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  // 处理标题失焦
  const handleTitleBlur = () => {
    setTitleEditing(false);
    if (hasUnsavedChanges) {
      onSave();
    }
  };

  // 处理内容失焦
  const handleContentBlur = () => {
    setContentEditing(false);
    if (hasUnsavedChanges) {
      onSave();
    }
  };

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTitleEditing(false);
        setContentEditing(false);
        if (hasUnsavedChanges) {
          onSave();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasUnsavedChanges, onSave]);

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
      <div 
        className="flex-1 flex items-center justify-center"
        style={{ backgroundColor: getBackgroundColor() }}
      >
        <div className="text-center" style={{ color: getTextColor() }}>
          <p className="text-lg">请选择一个章节开始写作</p>
          <p className="text-sm mt-2">在左侧选择或创建新的章节</p>
        </div>
      </div>
    );
  }

  const displayTitle = isEditing ? editingTitle : (chapter?.title || '');
  const displayContent = isEditing ? editingContent : (chapter?.content || '');

  return (
    <div 
      className="flex-1 h-full overflow-hidden cursor-text"
      style={{ 
        backgroundColor: getBackgroundColor(),
        ...getEditorStyle()
      }}
      onClick={handleContentClick}
    >
      {/* 标题区域 */}
      <div className="mb-4">
        {titleEditing ? (
          <input
            ref={titleRef}
            value={displayTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            onBlur={handleTitleBlur}
            className="w-full bg-transparent border-none outline-none text-xl font-bold"
            style={{ 
              color: getTextColor(),
              backgroundColor: 'transparent'
            }}
            placeholder="输入章节标题..."
          />
        ) : (
          <h1 
            className="text-xl font-bold cursor-text"
            style={{ color: getTextColor() }}
            onClick={(e) => {
              e.stopPropagation();
              handleTitleClick();
            }}
          >
            {displayTitle || '点击输入章节标题...'}
          </h1>
        )}
      </div>

      {/* 内容区域 */}
      <div className="flex-1">
        {contentEditing ? (
          <Textarea
            ref={textareaRef}
            value={displayContent}
            onChange={(e) => onContentChange(e.target.value)}
            onBlur={handleContentBlur}
            className="w-full h-full min-h-[500px] border-none resize-none bg-transparent outline-none"
            style={{
              color: getTextColor(),
              backgroundColor: 'transparent',
              fontFamily: fontSettings.fontFamily,
              fontSize: `${fontSettings.fontSize}px`,
              lineHeight: fontSettings.lineHeight,
            }}
            placeholder="开始写作..."
          />
        ) : (
          <div 
            className="whitespace-pre-wrap cursor-text min-h-[500px]"
            style={{ 
              color: getTextColor(),
              fontFamily: fontSettings.fontFamily,
              fontSize: `${fontSettings.fontSize}px`,
              lineHeight: fontSettings.lineHeight,
            }}
            onClick={handleContentClick}
          >
            {displayContent || '点击开始写作...'}
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleWritingInterface;