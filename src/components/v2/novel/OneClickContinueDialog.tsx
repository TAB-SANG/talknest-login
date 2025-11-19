import React, { useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Save, RefreshCw, Settings, Sparkles, Minimize2, Maximize2, Minimize } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import LoadingStepsDisplay from './LoadingStepsDisplay';
import { LoadingStep } from '@/hooks/novel/useContinueWriting';
import { cn } from '@/lib/utils';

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
    loadingSteps?: LoadingStep[];
  };
  onStartGeneration: () => void;
  onSaveToChapter: () => void;
  onRegenerate: () => void;
  onOpenConfig: () => void;
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
  onMinimize?: () => void;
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
  onOpenConfig,
  isMaximized = false,
  onToggleMaximize,
  onMinimize,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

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
      <DialogContent 
        className={cn(
          "flex flex-col transition-all duration-300",
          isMaximized 
            ? "max-w-[98vw] sm:max-w-[95vw] h-[98vh] sm:h-[95vh]" 
            : "max-w-[95vw] sm:max-w-4xl h-[90vh] sm:h-[80vh]"
        )}
      >
        <DialogHeader>
          <div className="flex items-center justify-between gap-2">
            <DialogTitle className="flex-1 text-base sm:text-lg">一键续写</DialogTitle>
            
            <div className="flex items-center gap-1 sm:gap-2">
              {/* 窗口控制按钮 */}
              <div className="flex items-center gap-0.5 sm:gap-1 mr-1 sm:mr-2 border-r pr-1 sm:pr-2">
                {onMinimize && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 sm:h-7 sm:w-7 p-0 hover:bg-accent"
                    onClick={onMinimize}
                    disabled={isGenerating}
                    title="最小化"
                  >
                    <Minimize className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </Button>
                )}
                {onToggleMaximize && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 sm:h-7 sm:w-7 p-0 hover:bg-accent"
                    onClick={onToggleMaximize}
                    title={isMaximized ? "还原窗口" : "最大化"}
                  >
                    {isMaximized ? (
                      <Minimize2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    ) : (
                      <Maximize2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    )}
                  </Button>
                )}
              </div>

              {/* 配置按钮 */}
              <Button
                variant="outline"
                size="sm"
                className="h-6 px-2 sm:h-7 sm:px-3 text-xs"
                onClick={onOpenConfig}
                disabled={isGenerating}
              >
                <Settings className="h-3 w-3 sm:h-3.5 sm:w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">配置</span>
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* 状态栏 */}
        <div className="space-y-2 pb-3 sm:pb-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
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
            <div className="text-xs sm:text-sm text-destructive bg-destructive/10 p-2 sm:p-3 rounded">
              {progress.error}
            </div>
          )}
        </div>

        {/* 导入步骤显示 */}
        {progress.status === 'preparing' && progress.loadingSteps && (
          <div className="mb-3 sm:mb-4 border rounded-lg p-3 sm:p-4 bg-muted/30 animate-fade-in">
            <div className="text-xs sm:text-sm font-medium mb-2 text-foreground">正在导入上下文...</div>
            <LoadingStepsDisplay steps={progress.loadingSteps} />
          </div>
        )}

        {/* 生成完成后显示步骤摘要 */}
        {(progress.status === 'generating' || progress.status === 'success') && progress.loadingSteps && (
          <div className="mb-3 sm:mb-4 border rounded-lg p-2 sm:p-3 bg-muted/20 opacity-60">
            <details className="cursor-pointer">
              <summary className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
                已导入的上下文 (点击查看详情)
              </summary>
              <div className="mt-2">
                <LoadingStepsDisplay steps={progress.loadingSteps} />
              </div>
            </details>
          </div>
        )}

        {/* 内容区域 */}
        <ScrollArea className="flex-1 border rounded-lg p-3 sm:p-4" ref={contentRef}>
          {generatedContent ? (
            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm sm:text-base">
              {generatedContent}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              {progress.status === 'idle' ? (
                <div className="text-center space-y-2">
                  <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 mx-auto opacity-50" />
                  <p className="text-xs sm:text-sm">点击"开始续写"生成内容</p>
                </div>
              ) : progress.status === 'preparing' ? (
                <div className="text-center space-y-2">
                  <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 mx-auto animate-spin" />
                  <p className="text-xs sm:text-sm">正在准备上下文...</p>
                </div>
              ) : null}
            </div>
          )}
        </ScrollArea>

        {/* 底部按钮 */}
        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0 sm:justify-between">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isGenerating}
            className="w-full sm:w-auto"
          >
            取消
          </Button>
          <div className="flex gap-2 w-full sm:w-auto">
            {progress.status === 'idle' || progress.status === 'error' ? (
              <Button onClick={onStartGeneration} disabled={isGenerating} className="flex-1 sm:flex-none">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                    <span className="text-xs sm:text-sm">生成中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="text-xs sm:text-sm">开始续写</span>
                  </>
                )}
              </Button>
            ) : progress.status === 'success' ? (
              <>
                <Button
                  variant="outline"
                  onClick={onRegenerate}
                  disabled={isGenerating}
                  className="flex-1 sm:flex-none"
                >
                  <RefreshCw className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="text-xs sm:text-sm">重新生成</span>
                </Button>
                <Button onClick={onSaveToChapter} disabled={isGenerating} className="flex-1 sm:flex-none">
                  <Save className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span className="text-xs sm:text-sm">保存到章节</span>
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
