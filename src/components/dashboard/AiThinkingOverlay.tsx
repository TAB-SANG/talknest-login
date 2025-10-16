import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Brain, Clock, Wifi, WifiOff, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AiTaskStage {
  id: string;
  label: string;
  icon: React.ReactNode;
  duration: number; // seconds
}

interface AiThinkingOverlayProps {
  isVisible: boolean;
  taskType: 'writing' | 'chat' | 'polish' | 'help';
  onCancel?: () => void;
  networkStatus?: 'online' | 'offline' | 'slow';
  className?: string;
}

const TASK_STAGES: Record<string, AiTaskStage[]> = {
  writing: [
    { id: 'analyze', label: '分析创作要求', icon: <Brain className="h-4 w-4" />, duration: 30 },
    { id: 'generate', label: '调用AI模型生成', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 120 },
    { id: 'optimize', label: '优化文本结构', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 30 },
    { id: 'complete', label: '完成生成', icon: <Brain className="h-4 w-4" />, duration: 10 }
  ],
  chat: [
    { id: 'understand', label: '理解问题', icon: <Brain className="h-4 w-4" />, duration: 15 },
    { id: 'process', label: 'AI思考中', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 45 },
    { id: 'generate', label: '生成回答', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 30 }
  ],
  polish: [
    { id: 'analyze', label: '分析文本内容', icon: <Brain className="h-4 w-4" />, duration: 20 },
    { id: 'apply', label: '应用润色要求', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 60 },
    { id: 'refine', label: '精炼表达', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 30 }
  ],
  help: [
    { id: 'search', label: '检索相关知识', icon: <Brain className="h-4 w-4" />, duration: 10 },
    { id: 'analyze', label: '分析您的问题', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 20 },
    { id: 'generate', label: '生成解答', icon: <Loader2 className="h-4 w-4 animate-spin" />, duration: 30 }
  ]
};

export const AiThinkingOverlay: React.FC<AiThinkingOverlayProps> = ({
  isVisible,
  taskType,
  onCancel,
  networkStatus = 'online',
  className
}) => {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [stageElapsedTime, setStageElapsedTime] = useState(0);

  const stages = TASK_STAGES[taskType] || TASK_STAGES.chat;
  const currentStage = stages[currentStageIndex];
  
  // 总进度计算
  const totalDuration = stages.reduce((sum, stage) => sum + stage.duration, 0);
  const completedDuration = stages.slice(0, currentStageIndex).reduce((sum, stage) => sum + stage.duration, 0);
  const progress = Math.min(((completedDuration + stageElapsedTime) / totalDuration) * 100, 95);

  useEffect(() => {
    console.log('AiThinkingOverlay状态变化:', { isVisible, taskType, stages: stages.length });
    
    if (!isVisible) {
      setCurrentStageIndex(0);
      setElapsedTime(0);
      setStageElapsedTime(0);
      return;
    }

    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
      setStageElapsedTime(prev => {
        const newStageTime = prev + 1;
        
        // 检查是否应该进入下一阶段
        if (newStageTime >= currentStage.duration && currentStageIndex < stages.length - 1) {
          setCurrentStageIndex(prevIndex => prevIndex + 1);
          return 0;
        }
        
        return newStageTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible, currentStage.duration, currentStageIndex, stages.length]);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}秒`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}分${remainingSeconds > 0 ? remainingSeconds + '秒' : ''}`;
  };

  const getNetworkIcon = () => {
    switch (networkStatus) {
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-400" />;
      case 'slow':
        return <Wifi className="h-4 w-4 text-yellow-400" />;
      default:
        return <Wifi className="h-4 w-4 text-green-400" />;
    }
  };

  const getNetworkMessage = () => {
    switch (networkStatus) {
      case 'offline':
        return '网络连接中断，正在重试...';
      case 'slow':
        return '网络较慢，请耐心等待...';
      default:
        return '';
    }
  };

  const getTaskTitle = () => {
    switch (taskType) {
      case 'writing':
        return 'AI创作中';
      case 'chat':
        return 'AI思考中';
      case 'polish':
        return 'AI润色中';
      case 'help':
        return 'AI助手回答中';
      default:
        return 'AI处理中';
    }
  };

  const getTips = () => {
    if (elapsedTime < 30) return '';
    if (elapsedTime < 60) return '正在深度思考，为您生成高质量内容...';
    if (elapsedTime < 120) return 'AI正在精心打磨内容，请稍候...';
    return '内容较复杂，AI正在反复优化，马上就好...';
  };

  if (!isVisible) return null;

  const overlayContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className={cn(
        "relative w-full max-w-md mx-4 p-8 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20",
        "dark:bg-gray-900/95 dark:border-gray-700/30",
        className
      )}>
        {/* 取消按钮 */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="取消请求"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        )}

        {/* 主要内容 */}
        <div className="text-center space-y-6">
          {/* 标题和主要动画 */}
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <Brain className="h-8 w-8 text-white animate-pulse" />
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {getTaskTitle()}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                已运行 {formatTime(elapsedTime)}
              </p>
            </div>
          </div>

          {/* 当前阶段 */}
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-3 p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-lg">
              {currentStage.icon}
              <span className="font-medium text-foreground">
                {currentStage.label}
              </span>
            </div>

            {/* 进度条 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>总体进度</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-blue-600 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* 阶段列表 */}
          <div className="space-y-2">
            {stages.map((stage, index) => (
              <div
                key={stage.id}
                className={cn(
                  "flex items-center gap-3 p-2 rounded-lg text-sm transition-all",
                  index < currentStageIndex && "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20",
                  index === currentStageIndex && "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20",
                  index > currentStageIndex && "text-muted-foreground"
                )}
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  {index < currentStageIndex ? (
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  ) : index === currentStageIndex ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <div className="w-2 h-2 bg-gray-300 dark:bg-gray-600 rounded-full" />
                  )}
                </div>
                <span>{stage.label}</span>
              </div>
            ))}
          </div>

          {/* 网络状态和提示 */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              {getNetworkIcon()}
              <span>{getNetworkMessage() || '网络连接正常'}</span>
            </div>
            
            {getTips() && (
              <p className="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                {getTips()}
              </p>
            )}
          </div>

          {/* 预计时间 */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              预计还需 {formatTime(Math.max(0, totalDuration - elapsedTime))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(overlayContent, document.body);
};