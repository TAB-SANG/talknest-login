import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { formatTokenCount } from '@/utils/tokenEstimator';

interface ContinueWritingProgressProps {
  status: 'idle' | 'preparing' | 'generating' | 'success' | 'error';
  currentTokens: number;
  maxTokens: number;
  error?: string;
}

const ContinueWritingProgress: React.FC<ContinueWritingProgressProps> = ({
  status,
  currentTokens,
  maxTokens,
  error
}) => {
  if (status === 'idle') return null;

  const getStatusIcon = () => {
    switch (status) {
      case 'preparing':
      case 'generating':
        return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'preparing':
        return '准备上下文中...';
      case 'generating':
        return '正在生成内容...';
      case 'success':
        return '续写完成！';
      case 'error':
        return '续写失败';
      default:
        return '';
    }
  };

  const tokenProgress = maxTokens > 0 ? (currentTokens / maxTokens) * 100 : 0;

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {getStatusIcon()}
          {getStatusText()}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {(status === 'preparing' || status === 'generating') && (
          <>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">上下文Token使用</span>
                <span className="font-medium">
                  {formatTokenCount(currentTokens)} / {formatTokenCount(maxTokens)}
                </span>
              </div>
              <Progress value={tokenProgress} className="h-2" />
            </div>
            {tokenProgress > 80 && (
              <p className="text-xs text-orange-600">
                Token使用率较高，可能会裁剪部分低优先级上下文
              </p>
            )}
          </>
        )}
        
        {status === 'error' && error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
        
        {status === 'success' && (
          <p className="text-sm text-green-600">
            内容已生成，使用了 {formatTokenCount(currentTokens)} tokens
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default ContinueWritingProgress;
