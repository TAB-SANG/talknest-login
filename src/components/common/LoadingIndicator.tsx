import React from 'react';
import { Loader2, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingIndicatorProps {
  isLoading: boolean;
  progress?: number;
  estimatedTime?: number;
  showProgress?: boolean;
  className?: string;
  retryCount?: number;
  onCancel?: () => void;
  networkStatus?: 'online' | 'offline' | 'slow';
}

export const LoadingIndicator = ({
  isLoading,
  progress = 0,
  estimatedTime,
  showProgress = false,
  className,
  retryCount = 0,
  onCancel,
  networkStatus = 'online'
}: LoadingIndicatorProps) => {
  if (!isLoading) return null;

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}秒`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}分${remainingSeconds}秒`;
  };

  const getNetworkIcon = () => {
    switch (networkStatus) {
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-500" />;
      case 'slow':
        return <Wifi className="h-4 w-4 text-yellow-500" />;
      default:
        return <Wifi className="h-4 w-4 text-green-500" />;
    }
  };

  const getStatusMessage = () => {
    if (retryCount > 0) {
      return `第${retryCount}次重试中...`;
    }
    if (networkStatus === 'slow') {
      return '网络较慢，请耐心等待...';
    }
    if (networkStatus === 'offline') {
      return '网络连接中断，正在重试...';
    }
    return 'AI正在思考中...';
  };

  return (
    <div className={cn(
      "flex flex-col items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-lg border",
      className
    )}>
      {/* 加载动画和状态 */}
      <div className="flex items-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        {getNetworkIcon()}
        <span className="text-sm text-muted-foreground">
          {getStatusMessage()}
        </span>
      </div>

      {/* 进度条 */}
      {showProgress && (
        <div className="w-full max-w-xs">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>进度</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* 预估时间 */}
      {estimatedTime && estimatedTime > 0 && (
        <div className="text-xs text-muted-foreground">
          预计还需 {formatTime(estimatedTime)}
        </div>
      )}

      {/* 重试提示 */}
      {retryCount > 0 && (
        <div className="text-xs text-yellow-600 dark:text-yellow-400">
          正在重试中，请稍候...
        </div>
      )}

      {/* 取消按钮 */}
      {onCancel && (
        <button
          onClick={onCancel}
          className="text-xs text-destructive hover:text-destructive/80 transition-colors"
        >
          取消请求
        </button>
      )}
    </div>
  );
};