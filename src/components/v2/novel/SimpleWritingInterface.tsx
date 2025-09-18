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

  const displayTitle = isEditing ? editingTitle : (chapter?.title || '');
  const displayContent = isEditing ? editingContent : (chapter?.content || '');

  return (
    <div 
      className="w-full h-full cursor-text overflow-auto"
      style={{ 
        backgroundColor: getBackgroundColor(),
        fontFamily: fontSettings.fontFamily,
        fontSize: `${fontSettings.fontSize}px`,
        lineHeight: fontSettings.lineHeight,
        color: getTextColor(),
      }}
      onClick={handleContentClick}
    >
      {/* 标题区域 */}
      {titleEditing ? (
        <input
          ref={titleRef}
          value={displayTitle}
          onChange={(e) => onTitleChange(e.target.value)}
          onBlur={handleTitleBlur}
          style={{ 
            width: '100%',
            background: 'transparent !important',
            backgroundColor: 'transparent !important',
            border: 'none !important',
            outline: 'none !important',
            boxShadow: 'none !important',
            appearance: 'none',
            WebkitAppearance: 'none',
            MozAppearance: 'textfield',
            color: getTextColor(),
            fontFamily: fontSettings.fontFamily,
            fontSize: `${fontSettings.fontSize * 1.2}px`,
            lineHeight: fontSettings.lineHeight,
            fontWeight: 'bold',
            padding: '20px 20px 10px 20px',
            margin: '0',
          }}
          placeholder="第2章"
        />
      ) : (
        <h1 
          className="text-xl font-bold cursor-text"
          style={{ 
            color: getTextColor(),
            fontFamily: fontSettings.fontFamily,
            fontSize: `${fontSettings.fontSize * 1.2}px`,
            lineHeight: fontSettings.lineHeight,
            padding: '20px 20px 10px 20px',
            margin: 0,
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleTitleClick();
          }}
        >
          {displayTitle || '第2章'}
        </h1>
      )}

      {/* 内容区域 */}
      {contentEditing ? (
        <textarea
          ref={textareaRef}
          value={displayContent}
          onChange={(e) => onContentChange(e.target.value)}
          onBlur={handleContentBlur}
          style={{
            width: '100%',
            background: 'transparent !important',
            backgroundColor: 'transparent !important',
            border: 'none !important',
            outline: 'none !important',
            boxShadow: 'none !important',
            resize: 'none',
            appearance: 'none',
            WebkitAppearance: 'none',
            MozAppearance: 'textfield',
            color: getTextColor(),
            fontFamily: fontSettings.fontFamily,
            fontSize: `${fontSettings.fontSize}px`,
            lineHeight: fontSettings.lineHeight,
            padding: '10px 20px 20px 20px',
            margin: '0',
            minHeight: 'calc(100vh - 100px)',
            height: 'calc(100vh - 100px)',
          }}
          placeholder="点击开始写作..."
        />
      ) : (
        <div 
          className="whitespace-pre-wrap cursor-text"
          style={{ 
            color: getTextColor(),
            fontFamily: fontSettings.fontFamily,
            fontSize: `${fontSettings.fontSize}px`,
            lineHeight: fontSettings.lineHeight,
            padding: '10px 20px 20px 20px',
            margin: 0,
            minHeight: 'calc(100vh - 100px)',
          }}
          onClick={handleContentClick}
        >
          {displayContent || ''}
        </div>
      )}
    </div>
  );
};

export default SimpleWritingInterface;