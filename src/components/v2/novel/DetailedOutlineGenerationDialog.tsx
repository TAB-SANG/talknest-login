import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Maximize2, Minimize2, X, Send, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { DetailedOutlineConfig, calculateDetailedOutlineConfig, validateDetailedOutlineConfig } from '@/types/detailedOutline';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface DetailedOutlineGenerationDialogProps {
  open: boolean;
  onClose: () => void;
  isGenerating: boolean;
  onGenerate: (totalChapters: number, totalWords: number, outlineContent: string) => void;
  onContinueConversation: (message: string) => void;
  conversationHistory: Message[];
  generatedContent: string;
  onSaveContent: (title: string, content: string) => Promise<boolean>;
  progress?: {
    current: number;
    total: number;
    currentRange: string;
    status: 'idle' | 'generating' | 'success' | 'error';
  };
}

export const DetailedOutlineGenerationDialog: React.FC<DetailedOutlineGenerationDialogProps> = ({
  open,
  onClose,
  isGenerating,
  onGenerate,
  onContinueConversation,
  conversationHistory,
  generatedContent,
  onSaveContent,
  progress,
}) => {
  const [windowMode, setWindowMode] = useState<'maximized' | 'minimized'>('maximized');
  const [outlineContent, setOutlineContent] = useState('');
  const [totalChapters, setTotalChapters] = useState(1000);
  const [totalWords, setTotalWords] = useState(1000000);
  const [input, setInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const hasStartedGeneration = conversationHistory.length > 0;

  // 自动滚动到底部
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [conversationHistory, generatedContent]);

  // 重置状态
  useEffect(() => {
    if (!open) {
      setWindowMode('maximized');
      setOutlineContent('');
      setTotalChapters(1000);
      setTotalWords(1000000);
      setInput('');
      setSaveTitle('');
      setShowSaveDialog(false);
    }
  }, [open]);

  const handleClose = () => {
    if (conversationHistory.length > 0 && !confirm('关闭将丢失当前对话内容，确定要关闭吗？')) {
      return;
    }
    onClose();
  };

  const handleStartGeneration = () => {
    const validation = validateDetailedOutlineConfig(totalChapters, totalWords);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    if (!outlineContent.trim()) {
      toast.error('请输入大纲内容');
      return;
    }

    onGenerate(totalChapters, totalWords, outlineContent);
  };

  const handleContinueConversation = () => {
    if (!input.trim()) {
      toast.error('请输入消息内容');
      return;
    }
    onContinueConversation(input);
    setInput('');
  };

  const handleOpenSaveDialog = () => {
    if (!generatedContent.trim()) {
      toast.error('没有可保存的内容');
      return;
    }
    setShowSaveDialog(true);
    setSaveTitle(`细纲_${new Date().toLocaleString('zh-CN').replace(/\//g, '-').replace(/:/g, '-')}`);
  };

  const handleSave = async () => {
    if (!saveTitle.trim()) {
      toast.error('请输入标题');
      return;
    }

    setIsSaving(true);
    try {
      const success = await onSaveContent(saveTitle, generatedContent);
      if (success) {
        setShowSaveDialog(false);
        setSaveTitle('');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleChaptersChange = (value: number) => {
    setTotalChapters(value);
    const minWords = 400000;
    const maxWords = 4000000;
    if (totalWords < minWords) {
      setTotalWords(minWords);
    } else if (totalWords > maxWords) {
      setTotalWords(maxWords);
    }
  };

  const config = calculateDetailedOutlineConfig(totalChapters, totalWords);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent 
        className={
          windowMode === 'maximized'
            ? '!fixed !inset-0 !max-w-none !h-screen !w-screen !translate-x-0 !translate-y-0 rounded-none p-0'
            : 'max-w-7xl h-[90vh] p-0'
        }
      >
        {/* 标题栏 */}
        <DialogHeader className="flex flex-row items-center justify-between p-4 border-b space-y-0">
          <DialogTitle className="flex items-center gap-3">
            <span>AI生成细纲</span>
            {progress && progress.status === 'generating' && (
              <span className="text-sm text-muted-foreground">
                ({progress.current}/{progress.total}) {progress.currentRange}
              </span>
            )}
          </DialogTitle>
          <div className="flex items-center gap-2">
            {hasStartedGeneration && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenSaveDialog}
                disabled={!generatedContent.trim() || isGenerating}
              >
                <Save className="w-4 h-4 mr-2" />
                保存
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setWindowMode(windowMode === 'maximized' ? 'minimized' : 'maximized')}
            >
              {windowMode === 'maximized' ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* 主内容区 */}
        <div className="flex h-[calc(100%-5rem)]">
          {/* 左侧：配置面板（仅在未开始生成时显示） */}
          {!hasStartedGeneration && (
            <div className="w-80 border-r p-4 space-y-4 overflow-y-auto">
              <div>
                <h3 className="font-medium mb-3">生成配置</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="outline">大纲内容</Label>
                    <textarea
                      id="outline"
                      value={outlineContent}
                      onChange={(e) => setOutlineContent(e.target.value)}
                      placeholder="请输入完整的大纲内容..."
                      className="w-full min-h-[200px] p-2 border rounded-md resize-none"
                    />
                  </div>

                  <div>
                    <Label htmlFor="chapters">总章节数</Label>
                    <Input
                      id="chapters"
                      type="number"
                      value={totalChapters}
                      onChange={(e) => handleChaptersChange(Number(e.target.value))}
                      min={1}
                      max={10000}
                    />
                  </div>

                  <div>
                    <Label htmlFor="words">总字数</Label>
                    <Input
                      id="words"
                      type="number"
                      value={totalWords}
                      onChange={(e) => setTotalWords(Number(e.target.value))}
                      min={400000}
                      max={4000000}
                      step={10000}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      范围: 400,000 - 4,000,000 字
                    </p>
                  </div>

                  <div className="p-3 bg-muted rounded-lg space-y-2">
                    <h4 className="text-sm font-medium">生成策略预览</h4>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>• 分段数量: {config.segmentsCount} 段</p>
                      <p>• 每段字数: 约 {config.wordsPerSegment.toLocaleString()} 字</p>
                      <p>• 每段章节数: 约 {Math.ceil(totalChapters / 10)} 章</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 右侧：对话区域 */}
          <div className="flex-1 flex flex-col">
            {/* 对话历史显示区 */}
            <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
              {!hasStartedGeneration ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-4 max-w-md">
                    <div className="text-muted-foreground">
                      配置完成后，点击下方"开始生成"按钮启动AI生成
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {conversationHistory.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <pre className="whitespace-pre-wrap font-sans text-sm">{msg.content}</pre>
                      </div>
                    </div>
                  ))}
                  
                  {/* 实时显示正在生成的内容 */}
                  {generatedContent && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] p-3 rounded-lg bg-muted">
                        <pre className="whitespace-pre-wrap font-sans text-sm">{generatedContent}</pre>
                        {isGenerating && (
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            生成中...
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* 输入区 */}
            <div className="border-t p-4">
              {!hasStartedGeneration ? (
                <Button
                  onClick={handleStartGeneration}
                  disabled={isGenerating}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    '开始生成'
                  )}
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleContinueConversation();
                      }
                    }}
                    placeholder="继续对话或提出修改建议..."
                    disabled={isGenerating}
                  />
                  <Button
                    onClick={handleContinueConversation}
                    disabled={isGenerating || !input.trim()}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 保存对话框 */}
        <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>保存细纲</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="save-title">标题</Label>
                <Input
                  id="save-title"
                  value={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.value)}
                  placeholder="请输入标题"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                  取消
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      保存中...
                    </>
                  ) : (
                    '确定'
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};
