import React, { useState, useEffect } from 'react';
import { Loader2, Brain, Zap, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WritingStatusIndicatorProps {
  isProcessing: boolean;
  className?: string;
}

export const WritingStatusIndicator = ({
  isProcessing,
  className
}: WritingStatusIndicatorProps) => {
  const [processingTime, setProcessingTime] = useState(0);
  const [currentStage, setCurrentStage] = useState(0);

  const stages = [
    { label: '正在分析您的要求...', icon: Brain, duration: 5 },
    { label: '调用AI大模型生成内容...', icon: Zap, duration: 30 },
    { label: '优化文字结构和逻辑...', icon: Loader2, duration: 20 },
    { label: '即将完成，请稍候...', icon: CheckCircle, duration: Infinity }
  ];

  useEffect(() => {
    if (!isProcessing) {
      setProcessingTime(0);
      setCurrentStage(0);
      return;
    }

    const interval = setInterval(() => {
      setProcessingTime(prev => {
        const newTime = prev + 1;
        
        // 根据时间切换阶段
        if (newTime <= 5) {
          setCurrentStage(0);
        } else if (newTime <= 35) {
          setCurrentStage(1);
        } else if (newTime <= 55) {
          setCurrentStage(2);
        } else {
          setCurrentStage(3);
        }
        
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isProcessing]);

  if (!isProcessing) return null;

  const currentStageInfo = stages[currentStage];
  const StageIcon = currentStageInfo.icon;
  const progress = Math.min((processingTime / 60) * 100, 95); // 最多显示95%

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`;
  };

  return (
    <div className={cn(
      "fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center",
      className
    )}>
      <div className="bg-card border rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        {/* 标题 */}
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-2">
            AI创作进行中
          </h3>
          <p className="text-sm text-muted-foreground">
            正在为您生成高质量内容，预计需要1-4分钟
          </p>
        </div>

        {/* 当前阶段指示器 */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <StageIcon className={cn(
                "h-5 w-5 text-primary",
                currentStage === 1 || currentStage === 2 ? "animate-spin" : "animate-pulse"
              )} />
              <div className="absolute -inset-1 bg-primary/20 rounded-full animate-ping opacity-75" />
            </div>
            <span className="text-sm font-medium text-foreground">
              {currentStageInfo.label}
            </span>
          </div>

          {/* 进度条 */}
          <div className="w-full bg-secondary rounded-full h-2 mb-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>已用时: {formatTime(processingTime)}</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        {/* 阶段列表 */}
        <div className="space-y-2 mb-4">
          {stages.slice(0, -1).map((stage, index) => {
            const StageIcon = stage.icon;
            const isCompleted = index < currentStage;
            const isCurrent = index === currentStage;
            
            return (
              <div
                key={index}
                className={cn(
                  "flex items-center gap-2 p-2 rounded text-xs",
                  isCompleted && "text-green-600 bg-green-50 dark:bg-green-900/20",
                  isCurrent && "text-primary bg-primary/10",
                  !isCompleted && !isCurrent && "text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <CheckCircle className="h-3 w-3" />
                ) : (
                  <StageIcon className={cn(
                    "h-3 w-3",
                    isCurrent && (index === 1 || index === 2) && "animate-spin"
                  )} />
                )}
                <span>{stage.label}</span>
              </div>
            );
          })}
        </div>

        {/* 提示信息 */}
        <div className="text-center space-y-2">
          <div className="text-xs text-muted-foreground">
            💡 生成高质量内容需要时间，请耐心等待
          </div>
          {processingTime > 60 && (
            <div className="text-xs text-orange-600 dark:text-orange-400">
              ⏰ 正在生成长篇内容，请继续等待...
            </div>
          )}
          {processingTime > 120 && (
            <div className="text-xs text-blue-600 dark:text-blue-400">
              🎯 即将完成，感谢您的耐心等待
            </div>
          )}
        </div>
      </div>
    </div>
  );
};