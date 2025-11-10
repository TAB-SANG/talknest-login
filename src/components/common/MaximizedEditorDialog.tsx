import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Maximize2,
  Minimize2,
  X,
  Search,
  Check,
  Loader2,
  Eye,
  Edit3,
  Focus,
  Palette,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface MaximizedEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  content: string;
  onSave: (content: string, title: string) => Promise<boolean> | boolean;
  readOnly?: boolean;
  autoSave?: boolean;
  autoSaveInterval?: number;
  initialMode?: 'edit' | 'preview';
  additionalActions?: React.ReactNode;
  fileType?: string;
  onTitleChange?: (title: string) => void;
}

const themes = {
  white: { bg: 'bg-background', text: 'text-foreground' },
  sepia: { bg: 'bg-[#f4ecd8]', text: 'text-gray-900' },
  green: { bg: 'bg-[#e3edcd]', text: 'text-gray-900' },
  dark: { bg: 'bg-gray-900', text: 'text-gray-100' },
};

const MaximizedEditorDialog: React.FC<MaximizedEditorDialogProps> = ({
  open,
  onOpenChange,
  title: initialTitle,
  content: initialContent,
  onSave,
  readOnly = false,
  autoSave = false,
  autoSaveInterval = 30000,
  initialMode = 'edit',
  additionalActions,
  fileType = 'file',
  onTitleChange,
}) => {
  const [isMaximized, setIsMaximized] = useState(true);
  const [mode, setMode] = useState<'edit' | 'preview'>(initialMode);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [fontSize, setFontSize] = useState('16');
  const [lineHeight, setLineHeight] = useState('1.8');
  const [theme, setTheme] = useState<keyof typeof themes>('white');
  
  const [editTitle, setEditTitle] = useState(initialTitle);
  const [editContent, setEditContent] = useState(initialContent);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<string>('从未');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout>();

  // 字数统计
  const wordCount = editContent.replace(/\s/g, '').length;
  const charCount = editContent.length;
  const lineCount = editContent.split('\n').length;

  // 初始化内容
  useEffect(() => {
    if (open) {
      setEditTitle(initialTitle);
      setEditContent(initialContent);
      setHasUnsavedChanges(false);
    }
  }, [open, initialTitle, initialContent]);

  // 监听内容变化
  useEffect(() => {
    if (editTitle !== initialTitle || editContent !== initialContent) {
      setHasUnsavedChanges(true);
    }
  }, [editTitle, editContent, initialTitle, initialContent]);

  // 自动保存
  useEffect(() => {
    if (autoSave && hasUnsavedChanges && !isSaving) {
      autoSaveTimerRef.current = setTimeout(() => {
        handleSave(true);
      }, autoSaveInterval);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [autoSave, hasUnsavedChanges, isSaving, editContent, editTitle]);

  // 快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S 保存
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      // Esc 关闭
      if (e.key === 'Escape' && !isFocusMode) {
        handleClose();
      }
      // Ctrl+F 搜索
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowSearch(true);
      }
      // F11 专注模式
      if (e.key === 'F11') {
        e.preventDefault();
        setIsFocusMode(!isFocusMode);
      }
    };

    if (open) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, isFocusMode, hasUnsavedChanges]);

  // 搜索高亮
  useEffect(() => {
    if (searchQuery && editContent) {
      const matches = editContent.match(new RegExp(searchQuery, 'gi'));
      setMatchCount(matches ? matches.length : 0);
    } else {
      setMatchCount(0);
    }
  }, [searchQuery, editContent]);

  const handleSave = useCallback(async (isAutoSave = false) => {
    if (!editTitle.trim()) {
      if (!isAutoSave) {
        toast.error('标题不能为空');
      }
      return;
    }

    setIsSaving(true);
    try {
      const result = await Promise.resolve(onSave(editContent, editTitle));
      if (result) {
        setHasUnsavedChanges(false);
        const now = new Date();
        setLastSaveTime(`${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`);
        
        if (!isAutoSave) {
          toast.success('保存成功');
        }
        
        if (onTitleChange) {
          onTitleChange(editTitle);
        }
      }
    } catch (error) {
      if (!isAutoSave) {
        toast.error('保存失败');
      }
    } finally {
      setIsSaving(false);
    }
  }, [editContent, editTitle, onSave, onTitleChange]);

  const handleClose = () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm('有未保存的更改，确定要关闭吗？');
      if (!confirmed) return;
    }
    onOpenChange(false);
    setIsMaximized(true);
    setIsFocusMode(false);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditContent(e.target.value);
  };

  const renderContent = () => {
    const themeClasses = themes[theme];
    const contentStyle = {
      fontSize: `${fontSize}px`,
      lineHeight: lineHeight,
    };

    if (mode === 'edit') {
      return (
        <Textarea
          ref={textareaRef}
          value={editContent}
          onChange={handleContentChange}
          readOnly={readOnly}
          className={cn(
            'w-full h-full resize-none border-none focus-visible:ring-0 px-16 py-8',
            themeClasses.bg,
            themeClasses.text
          )}
          style={contentStyle}
          placeholder="开始编写内容..."
        />
      );
    }

    return (
      <ScrollArea className="h-full">
        <div
          className={cn(
            'px-16 py-8 prose prose-slate max-w-none',
            themeClasses.bg,
            themeClasses.text
          )}
          style={contentStyle}
        >
          {editContent.split('\n').map((line, i) => (
            <p key={i} className="mb-4">
              {line || '\u00A0'}
            </p>
          ))}
        </div>
      </ScrollArea>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'p-0 flex flex-col gap-0',
          isMaximized ? 'max-w-[95vw] h-[95vh]' : 'max-w-6xl h-[90vh]'
        )}
        onInteractOutside={(e) => {
          if (hasUnsavedChanges) {
            e.preventDefault();
          }
        }}
      >
        {/* 工具栏 */}
        {!isFocusMode && (
          <div className="h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0">
            <div className="flex items-center justify-between px-4 h-full">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  readOnly={readOnly}
                  className="font-semibold text-lg border-none focus-visible:ring-0 bg-transparent max-w-md"
                  placeholder="文件标题"
                />
                
                <Separator orientation="vertical" className="h-6" />
                
                <ToggleGroup type="single" value={mode} onValueChange={(v) => v && setMode(v as 'edit' | 'preview')}>
                  <ToggleGroupItem value="edit" className="gap-2">
                    <Edit3 className="w-4 h-4" />
                    <span className="hidden sm:inline">编辑</span>
                  </ToggleGroupItem>
                  <ToggleGroupItem value="preview" className="gap-2">
                    <Eye className="w-4 h-4" />
                    <span className="hidden sm:inline">预览</span>
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="flex items-center gap-2">
                <Select value={fontSize} onValueChange={setFontSize}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12px</SelectItem>
                    <SelectItem value="14">14px</SelectItem>
                    <SelectItem value="16">16px</SelectItem>
                    <SelectItem value="18">18px</SelectItem>
                    <SelectItem value="20">20px</SelectItem>
                    <SelectItem value="22">22px</SelectItem>
                    <SelectItem value="24">24px</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={lineHeight} onValueChange={setLineHeight}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1.4">1.4</SelectItem>
                    <SelectItem value="1.6">1.6</SelectItem>
                    <SelectItem value="1.8">1.8</SelectItem>
                    <SelectItem value="2.0">2.0</SelectItem>
                    <SelectItem value="2.2">2.2</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={theme} onValueChange={(v) => setTheme(v as keyof typeof themes)}>
                  <SelectTrigger className="w-24">
                    <Palette className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="white">纯白</SelectItem>
                    <SelectItem value="sepia">暖黄</SelectItem>
                    <SelectItem value="green">护眼</SelectItem>
                    <SelectItem value="dark">深色</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSearch(!showSearch)}
                  className={showSearch ? 'bg-accent' : ''}
                >
                  <Search className="w-4 h-4" />
                </Button>

                {additionalActions}

                <Separator orientation="vertical" className="h-6" />

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFocusMode(!isFocusMode)}
                  title="专注模式 (F11)"
                >
                  <Focus className="w-4 h-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMaximized(!isMaximized)}
                >
                  {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>

                <Button variant="ghost" size="icon" onClick={handleClose}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* 搜索栏 */}
        {showSearch && !isFocusMode && (
          <div className="px-4 py-2 border-b bg-muted/30 flex items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索内容..."
              className="max-w-md"
            />
            {matchCount > 0 && (
              <span className="text-sm text-muted-foreground">
                找到 {matchCount} 处
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={() => setShowSearch(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* 内容区域 */}
        <div className="flex-1 overflow-hidden min-h-0">
          {renderContent()}
        </div>

        {/* 状态栏 */}
        {!isFocusMode && (
          <div className="h-10 border-t bg-muted/30 px-4 flex items-center justify-between text-xs text-muted-foreground flex-shrink-0">
            <div className="flex items-center gap-4">
              <span>字数: {wordCount.toLocaleString()}</span>
              <Separator orientation="vertical" className="h-4" />
              <span>字符: {charCount.toLocaleString()}</span>
              <Separator orientation="vertical" className="h-4" />
              <span>行数: {lineCount}</span>
              {searchQuery && matchCount > 0 && (
                <>
                  <Separator orientation="vertical" className="h-4" />
                  <span>匹配: {matchCount}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4">
              {!readOnly && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSave()}
                  disabled={isSaving || !hasUnsavedChanges}
                  className="h-7"
                >
                  保存 (Ctrl+S)
                </Button>
              )}
              
              {isSaving ? (
                <span className="flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  保存中...
                </span>
              ) : hasUnsavedChanges ? (
                <span className="text-amber-600">● 未保存更改</span>
              ) : (
                <span className="flex items-center gap-1 text-green-600">
                  <Check className="w-3 h-3" />
                  已保存
                </span>
              )}
              
              <Separator orientation="vertical" className="h-4" />
              <span>上次保存: {lastSaveTime}</span>
            </div>
          </div>
        )}

        {/* 专注模式悬浮工具栏 */}
        {isFocusMode && (
          <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-background/80 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-center justify-end px-4 gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSave()}
              disabled={isSaving || !hasUnsavedChanges}
            >
              保存
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFocusMode(false)}
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MaximizedEditorDialog;
