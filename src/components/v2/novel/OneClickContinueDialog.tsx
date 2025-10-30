import React, { useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Save, RefreshCw, Sparkles } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface OneClickContinueDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isGenerating: boolean;
  generatedContent: string;
  progress: {
    status: 'idle' | 'preparing' | 'generating' | 'success' | 'error';
    currentTokens: number;
    maxTokens: number;
    error?: string;
  };
  onStartGeneration: () => void;
  onSaveToChapter: () => void;
  onRegenerate: () => void;
}

const OneClickContinueDialog: React.FC<OneClickContinueDialogProps> = ({
  open,
  onOpenChange,
  isGenerating,
  generatedContent,
  progress,
  onStartGeneration,
  onSaveToChapter,
  onRegenerate,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  
  // 配置状态
  const [continueWordCount, setContinueWordCount] = useState(2000);
  const [continueWordMargin, setContinueWordMargin] = useState(300);
  const [continueReadPreviousChapters, setContinueReadPreviousChapters] = useState(0);
  const [continueReadNextChapters, setContinueReadNextChapters] = useState(1);

  // 自动滚动到底部
  useEffect(() => {
    if (contentRef.current && generatedContent) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [generatedContent]);

  const getStatusText = () => {
    switch (progress.status) {
      case 'preparing':
        return '正在准备上下文...';
      case 'generating':
        return '正在生成内容...';
      case 'success':
        return '生成完成';
      case 'error':
        return '生成失败';
      default:
        return '准备就绪';
    }
  };

  const getStatusIcon = () => {
    switch (progress.status) {
      case 'preparing':
      case 'generating':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'success':
        return <Sparkles className="h-4 w-4 text-green-500" />;
      case 'error':
        return <span className="text-destructive">✕</span>;
      default:
        return null;
    }
  };

  const tokenProgress = progress.maxTokens > 0 
    ? (progress.currentTokens / progress.maxTokens) * 100 
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[85vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl">一键续写</DialogTitle>
        </DialogHeader>
        
        {/* 配置卡片 */}
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">生成配置</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 续写字数 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">续写字数</Label>
                  <span className="text-sm text-muted-foreground">{continueWordCount}字</span>
                </div>
                <Slider
                  value={[continueWordCount]}
                  onValueChange={([value]) => setContinueWordCount(value)}
                  min={1000}
                  max={5000}
                  step={100}
                  className="accent-primary"
                  disabled={isGenerating}
                />
              </div>
              
              {/* 字数误差 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">字数误差</Label>
                  <span className="text-sm text-muted-foreground">±{continueWordMargin}字</span>
                </div>
                <Slider
                  value={[continueWordMargin]}
                  onValueChange={([value]) => setContinueWordMargin(value)}
                  min={100}
                  max={500}
                  step={50}
                  className="accent-primary"
                  disabled={isGenerating}
                />
              </div>
              
              {/* 向前读取 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">向前读取章节</Label>
                  <span className="text-sm text-muted-foreground">{continueReadPreviousChapters}章</span>
                </div>
                <Slider
                  value={[continueReadPreviousChapters]}
                  onValueChange={([value]) => setContinueReadPreviousChapters(value)}
                  min={0}
                  max={5}
                  step={1}
                  className="accent-primary"
                  disabled={isGenerating}
                />
              </div>
              
              {/* 向后读取 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-sm font-medium">向后读取章节</Label>
                  <span className="text-sm text-muted-foreground">{continueReadNextChapters}章</span>
                </div>
                <Slider
                  value={[continueReadNextChapters]}
                  onValueChange={([value]) => setContinueReadNextChapters(value)}
                  min={0}
                  max={5}
                  step={1}
                  className="accent-primary"
                  disabled={isGenerating}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 状态栏 */}
        <div className="space-y-2 pb-4">
          <div className="flex items-center gap-2 text-sm">
            {getStatusIcon()}
            <span>{getStatusText()}</span>
            {progress.status === 'generating' && (
              <span className="text-muted-foreground">
                ({progress.currentTokens} / {progress.maxTokens} tokens)
              </span>
            )}
          </div>
          {progress.status === 'generating' && (
            <Progress value={tokenProgress} className="h-1" />
          )}
          {progress.error && (
            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {progress.error}
            </div>
          )}
        </div>

        {/* 内容区域 */}
        <Card className="flex-1 overflow-hidden">
          <CardContent className="p-0 h-full">
            <ScrollArea className="h-full p-4" ref={contentRef}>
              {generatedContent ? (
                <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                  {generatedContent}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  {progress.status === 'idle' ? (
                    <div className="text-center space-y-2">
                      <Sparkles className="h-8 w-8 mx-auto opacity-50" />
                      <p>点击"开始续写"生成内容</p>
                    </div>
                  ) : progress.status === 'preparing' ? (
                    <div className="text-center space-y-2">
                      <Loader2 className="h-8 w-8 mx-auto animate-spin" />
                      <p>正在准备上下文...</p>
                    </div>
                  ) : null}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* 底部按钮 */}
        <DialogFooter className="flex justify-between sm:justify-between">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isGenerating}
          >
            取消
          </Button>
          <div className="flex gap-2">
            {progress.status === 'idle' || progress.status === 'error' ? (
              <Button onClick={onStartGeneration} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    开始续写
                  </>
                )}
              </Button>
            ) : progress.status === 'success' ? (
              <>
                <Button
                  variant="outline"
                  onClick={onRegenerate}
                  disabled={isGenerating}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  重新生成
                </Button>
                <Button onClick={onSaveToChapter} disabled={isGenerating}>
                  <Save className="mr-2 h-4 w-4" />
                  保存到章节
                </Button>
              </>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OneClickContinueDialog;
