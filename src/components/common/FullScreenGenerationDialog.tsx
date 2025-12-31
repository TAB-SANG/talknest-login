import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { X, Minimize2, Maximize2, Send, Loader2, Save, User, Bot, StopCircle, Minimize } from 'lucide-react';
import { cn } from '@/lib/utils';
import UniversalContextSelector from './UniversalContextSelector';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export type LibraryType = 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

export interface RecommendedContext {
  type: string;
  side?: 'left' | 'right';
  hint?: string;
}

interface FullScreenGenerationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  isGenerating: boolean;
  libraryType: LibraryType;
  availableContextTypes?: string[];
  onGenerate: (prompt: string, contexts: ContextItem[], wordCount?: number) => Promise<void>;
  onContinueConversation: (message: string, conversationHistory: Message[]) => Promise<void>;
  conversationHistory: Message[];
  onSaveContent: (content: string, title: string) => Promise<void | boolean>;
  showConfigPanel?: boolean;
  configPanel?: React.ReactNode;
  recommendedContexts?: RecommendedContext[];
  currentBatch?: number;
  totalBatches?: number;
  isMinimized?: boolean;
  onMinimize?: () => void;
  onAbort?: () => void;
  wordCount?: number;
}

const getDialogConfig = (libraryType: LibraryType) => {
  const configs = {
    outline: {
      title: '大纲生成',
      promptPlaceholder: '请描述您想要生成的大纲内容，例如：生成一个都市修仙小说大纲...',
      buttonText: '生成大纲',
      saveButtonText: '保存大纲',
      titlePlaceholder: '请输入大纲标题'
    },
    detailed: {
      title: '卷岗生成',
      promptPlaceholder: '请描述您想要生成的卷岗内容...',
      buttonText: '生成卷岗',
      saveButtonText: '保存卷岗',
      titlePlaceholder: '请输入卷岗标题'
    },
    chapter: {
      title: '章纲生成',
      promptPlaceholder: '请描述您想要生成的章纲内容...',
      buttonText: '生成章纲',
      saveButtonText: '保存章纲',
      titlePlaceholder: '请输入章纲标题'
    },
    material: {
      title: '素材生成',
      promptPlaceholder: '请描述您需要什么样的素材...',
      buttonText: '生成素材',
      saveButtonText: '保存素材',
      titlePlaceholder: '请输入素材标题'
    },
    summary: {
      title: '摘要生成',
      promptPlaceholder: '请描述需要生成摘要的内容...',
      buttonText: '生成摘要',
      saveButtonText: '保存摘要',
      titlePlaceholder: '请输入摘要标题'
    },
    imitation: {
      title: '仿写生成',
      promptPlaceholder: '请描述您想要仿写的内容和风格...',
      buttonText: '生成仿写',
      saveButtonText: '保存仿写',
      titlePlaceholder: '请输入仿写标题'
    }
  };
  return configs[libraryType];
};

export const FullScreenGenerationDialog: React.FC<FullScreenGenerationDialogProps> = ({
  isOpen,
  onClose,
  isGenerating,
  libraryType,
  availableContextTypes,
  onGenerate,
  onContinueConversation,
  conversationHistory,
  onSaveContent,
  showConfigPanel = false,
  configPanel,
  recommendedContexts,
  currentBatch = 0,
  totalBatches = 0,
  isMinimized = false,
  onMinimize,
  onAbort,
  wordCount = 5000,
}) => {
  const [windowMode, setWindowMode] = useState<'maximized' | 'minimized'>('maximized');
  const [customPrompt, setCustomPrompt] = useState('');
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [contentToSave, setContentToSave] = useState('');
  const [isContextOpen, setIsContextOpen] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const config = getDialogConfig(libraryType);

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current;
      // 使用 setTimeout 确保 DOM 更新完成后再滚动
      setTimeout(() => {
        scrollElement.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    }
  }, [conversationHistory, isGenerating]);

  // 重置状态并刷新上下文数据
  useEffect(() => {
    if (!isOpen) {
      setCustomPrompt('');
      setCurrentInput('');
      setSaveTitle('');
      setShowSaveDialog(false);
      setContentToSave('');
      setIsContextOpen(true);
    } else {
      // 对话框打开时触发刷新，确保加载最新文件
      setRefreshTrigger(prev => prev + 1);
    }
  }, [isOpen]);

  // 开始生成
  const handleStartGeneration = async () => {
    if (!customPrompt.trim()) return;
    await onGenerate(customPrompt, selectedContexts, wordCount);
    setCustomPrompt('');
    setIsContextOpen(false);
  };

  // 继续对话
  const handleContinueConversation = async () => {
    if (!currentInput.trim() || isGenerating) return;
    await onContinueConversation(currentInput, conversationHistory);
    setCurrentInput('');
  };

  // 打开保存对话框
  const handleOpenSaveDialog = (content: string) => {
    setContentToSave(content);
    setShowSaveDialog(true);
  };

  // 保存内容
  const handleSave = async () => {
    if (!saveTitle.trim()) return;
    setIsSaving(true);
    try {
      await onSaveContent(contentToSave, saveTitle);
      setShowSaveDialog(false);
      setSaveTitle('');
      setContentToSave('');
    } finally {
      setIsSaving(false);
    }
  };

  // 终止生成
  const handleAbort = () => {
    if (onAbort) {
      onAbort();
      toast.info('已终止生成');
    }
  };

  // 关闭确认
  const handleClose = () => {
    // 如果正在生成，先终止
    if (isGenerating && onAbort) {
      onAbort();
    }
    
    if (conversationHistory.length > 0) {
      const hasUnsaved = conversationHistory.some(msg => msg.role === 'assistant');
      if (hasUnsaved && !confirm('关闭后对话记录将丢失，确定要关闭吗？')) {
        return;
      }
    }
    onClose();
  };

  // 阻止在生成期间或有未保存内容时点击外部关闭
  const handleInteractOutside = (e: Event) => {
    if (isGenerating) {
      e.preventDefault();
      toast.warning('正在生成中，请先终止生成', {
        description: '您可以点击"终止生成"按钮立即停止'
      });
      return;
    }
    
    if (conversationHistory.length > 0) {
      const hasUnsaved = conversationHistory.some(msg => msg.role === 'assistant');
      if (hasUnsaved) {
        e.preventDefault();
        toast.warning('有未保存的内容', {
          description: '请先保存内容或使用右上角的关闭按钮'
        });
        return;
      }
    }
  };

  return (
    <Dialog open={isOpen && !isMinimized} onOpenChange={handleClose}>
      <DialogContent 
        className={cn(
          "p-0 transition-all duration-300 flex flex-col [&>button]:hidden gap-0 border-0",
          windowMode === 'maximized' 
            ? "!fixed !inset-0 !max-w-none !h-screen !w-screen !translate-x-0 !translate-y-0 rounded-none" 
            : "w-[90vw] h-[85vh] max-w-6xl"
        )}
        onInteractOutside={handleInteractOutside}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">{config.title}</h2>
          <div className="flex items-center gap-2">
            {isGenerating && onAbort && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleAbort}
                className="gap-2"
                title="立即终止生成"
              >
                <StopCircle className="w-4 h-4" />
                终止生成
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setWindowMode(windowMode === 'maximized' ? 'minimized' : 'maximized')}
              className="h-8 w-8"
              title={windowMode === 'maximized' ? '窗口化' : '最大化'}
            >
              {windowMode === 'maximized' ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            {onMinimize && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onMinimize}
                className="h-8 w-8"
                title="最小化"
              >
                <Minimize className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8"
              title="关闭"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* 主体区域 */}
        <div className="flex-1 flex overflow-hidden">
          {/* 左侧配置面板（可选） */}
          {showConfigPanel && configPanel && (
            <div className="w-80 border-r flex flex-col">
              <div className="p-4 border-b">
                {configPanel}
              </div>
            </div>
          )}

          {/* 右侧对话区域 */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* 上下文选择区域（可折叠） */}
            {conversationHistory.length === 0 && (
              <Collapsible open={isContextOpen} onOpenChange={setIsContextOpen}>
                <div className="border-b">
                  <CollapsibleTrigger className="w-full px-6 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-base">{config.title}</span>
                      <span className="text-muted-foreground">-</span>
                      <span className="font-medium text-sm">选择上下文内容</span>
                      {selectedContexts.length > 0 && (
                        <Badge variant="secondary" className="ml-2">
                          已选择 {selectedContexts.length} 项
                        </Badge>
                      )}
                    </div>
                    <ChevronDown className={cn("w-4 h-4 transition-transform", isContextOpen && "rotate-180")} />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-6 pb-4 max-h-[calc(100vh-280px)] overflow-y-auto">
                      <UniversalContextSelector
                        availableTypes={availableContextTypes as any || []}
                        selectedContexts={selectedContexts}
                        onContextChange={setSelectedContexts}
                        libraryType={libraryType}
                        recommendedContexts={recommendedContexts as any}
                        refreshTrigger={refreshTrigger}
                      />
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            )}

            {/* 对话历史区域 */}
            {conversationHistory.length > 0 && (
            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full px-6 py-4">
                <div className="space-y-6" ref={scrollRef}>
                  {conversationHistory.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex gap-3",
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      )}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      <div
                        className={cn(
                          "max-w-[80%] rounded-lg p-4",
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                      >
                        <div className="whitespace-pre-wrap break-words">{message.content}</div>
                        {message.role === 'assistant' && (
                          <div className="mt-3 pt-3 border-t border-border/50">
                            <Button
                              size="sm"
                              onClick={() => handleOpenSaveDialog(message.content)}
                              className="gap-2"
                            >
                              <Save className="w-4 h-4" />
                              {config.saveButtonText}
                            </Button>
                          </div>
                        )}
                      </div>
                      {message.role === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                  {isGenerating && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-5 h-5 text-primary" />
                      </div>
                      <div className="bg-muted rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">
                            正在生成中...
                            {totalBatches > 0 && (
                              <span className="ml-2 text-primary font-medium">
                                ({currentBatch}/{totalBatches})
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
            )}

            {/* 输入区域 */}
            <div className="border-t px-6 py-4">
            {conversationHistory.length === 0 ? (
              <div className="space-y-3">
                <Textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder={config.promptPlaceholder}
                  className="min-h-[100px] resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      handleStartGeneration();
                    }
                  }}
                />
                <div className="flex justify-end">
                  <Button
                    onClick={handleStartGeneration}
                    disabled={!customPrompt.trim() || isGenerating}
                    className="gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        生成中...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        {config.buttonText}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <Textarea
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder="继续提出修改要求，例如：把第一章改成..."
                  className="min-h-[80px] resize-none flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      handleContinueConversation();
                    }
                  }}
                />
                <Button
                  onClick={handleContinueConversation}
                  disabled={!currentInput.trim() || isGenerating}
                  className="gap-2 self-end"
                >
                  {isGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 保存对话框 */}
        {showSaveDialog && (
          <div className="absolute inset-0 bg-background/95 flex items-center justify-center p-6 z-50">
            <div className="bg-card border rounded-lg p-6 max-w-md w-full space-y-4">
              <h3 className="text-lg font-semibold">保存内容</h3>
              <div className="space-y-2">
                <Label htmlFor="save-title">标题</Label>
                <Input
                  id="save-title"
                  value={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.value)}
                  placeholder={config.titlePlaceholder}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSave();
                    }
                  }}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowSaveDialog(false);
                    setSaveTitle('');
                    setContentToSave('');
                  }}
                  disabled={isSaving}
                >
                  取消
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!saveTitle.trim() || isSaving}
                  className="gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      保存
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};