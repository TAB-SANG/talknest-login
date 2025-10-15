/**
 * 细纲生成对话框 - 第二步：对话式生成
 */

import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Maximize2, Minimize2, X, Send, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface DetailedOutlineGenerationDialogProps {
  open: boolean;
  onClose: () => void;
  isGenerating: boolean;
  onGenerate: (customPrompt: string) => Promise<void>;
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

  const handleFirstGeneration = async () => {
    if (!input.trim()) {
      toast.error('请输入细纲要求');
      return;
    }
    const message = input;
    setInput('');
    await onGenerate(message);
  };

  const handleContinueConversation = () => {
    if (!input.trim()) {
      toast.error('请输入消息内容');
      return;
    }
    onContinueConversation(input);
    setInput('');
  };

  const handleSendMessage = () => {
    if (!hasStartedGeneration) {
      handleFirstGeneration();
    } else {
      handleContinueConversation();
    }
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
            <span>AI生成细纲 - 对话式生成</span>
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

        {/* 对话区域 - 全屏 */}
        <div className="flex flex-col h-[calc(100%-5rem)]">
          {/* 对话历史显示区 */}
          <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
            {!hasStartedGeneration ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center space-y-4 max-w-md">
                  <div className="text-muted-foreground">
                    在下方输入框中输入您的细纲要求，AI将基于您之前选择的大纲内容和配置进行生成
                  </div>
                  <div className="text-sm text-muted-foreground">
                    💡 提示：您可以描述希望生成的细纲风格、详细程度等要求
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
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={hasStartedGeneration ? "继续对话或提出修改建议..." : "输入细纲要求，例如：生成详细的细纲，包括每章的主要情节和人物发展..."}
                disabled={isGenerating}
              />
              <Button
                onClick={handleSendMessage}
                disabled={isGenerating || !input.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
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
                <Input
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
