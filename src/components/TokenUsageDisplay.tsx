
import React from 'react';
import { useTokenCount } from '@/hooks/useTokenCount';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function TokenUsageDisplay() {
  const { user } = useAuth();
  const {
    totalTokens,
    totalUsage,
    tokenLimit,
    isLoading,
    isLimitExceeded,
    loadTokenUsage
  } = useTokenCount();

  // 格式化数字显示
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('zh-CN').format(num);
  };

  // 刷新使用统计
  const handleRefresh = () => {
    console.log('手动刷新token使用量');
    loadTokenUsage();
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Token使用统计</CardTitle>
          <CardDescription>登录后查看您的Token使用情况</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      <div className={cn(
        "rounded-xl border p-4",
        isLimitExceeded 
          ? "bg-gradient-to-r from-destructive/20 to-destructive/5 border-destructive/30" 
          : "bg-gradient-to-r from-primary/10 to-background/80"
      )}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className={cn(
              "h-5 w-5",
              isLimitExceeded ? "text-destructive" : "text-primary"
            )} />
            <h3 className="font-medium">使用情况</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-8 w-8"
            title="刷新使用统计"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {isLimitExceeded && (
          <div className="mb-4 flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm font-medium">
              您已超出Token使用限制，请升级会员计划
            </span>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex justify-between items-center mb-1">
            <div className="space-y-1">
              <p className="text-sm font-medium">已使用Token</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{formatNumber(totalTokens)}</span>
                <span className="text-sm text-muted-foreground">/ {formatNumber(tokenLimit)}</span>
              </div>
            </div>
            <Badge 
              variant={isLimitExceeded ? "destructive" : "outline"} 
              className={cn(
                "py-1",
                !isLimitExceeded && totalUsage > 80 ? "bg-amber-100 text-amber-800 hover:bg-amber-100" : ""
              )}
            >
              {totalUsage}%
            </Badge>
          </div>

          <Progress 
            value={totalUsage} 
            className={cn(
              "h-2",
              isLimitExceeded 
                ? "bg-destructive/20" 
                : totalUsage > 80 
                  ? "bg-amber-100" 
                  : "bg-primary/20"
            )} 
          />

          <p className="text-xs text-muted-foreground mt-2">
            {isLimitExceeded 
              ? "您的Token配额已用尽，请升级会员计划以获取更多配额" 
              : `还可以使用约 ${formatNumber(tokenLimit - totalTokens)} 个Token`}
            {isLoading && <span className="ml-2">正在更新...</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
