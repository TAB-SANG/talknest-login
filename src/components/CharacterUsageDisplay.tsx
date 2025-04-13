
import React from 'react';
import { useCharacterCount } from '@/hooks/useCharacterCount';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';

export function CharacterUsageDisplay() {
  const { user } = useAuth();
  const {
    totalCharacters,
    totalUsage,
    characterLimit,
    isLoading,
    isLimitExceeded,
    loadCharacterUsage
  } = useCharacterCount();

  // 格式化数字显示
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('zh-CN').format(num);
  };

  // 刷新使用统计
  const handleRefresh = () => {
    loadCharacterUsage();
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>字符使用统计</CardTitle>
          <CardDescription>登录后查看您的字符使用情况</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className={isLimitExceeded ? 'border-destructive' : ''}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-lg">字符使用统计</CardTitle>
          <CardDescription>
            监控您的AI生成内容字符使用情况
          </CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent>
        {isLimitExceeded && (
          <div className="mb-4 flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm font-medium">
              您已超出字符使用限制，请升级会员计划
            </span>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex justify-between items-center mb-1">
            <div className="space-y-1">
              <p className="text-sm font-medium">已使用字符</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{formatNumber(totalCharacters)}</span>
                <span className="text-sm text-muted-foreground">/ {formatNumber(characterLimit)}</span>
              </div>
            </div>
            <Badge variant={isLimitExceeded ? "destructive" : "outline"} className="py-1">
              {totalUsage}%
            </Badge>
          </div>

          <Progress 
            value={totalUsage} 
            className={`h-2 ${isLimitExceeded ? 'bg-destructive/20' : ''}`} 
          />

          <p className="text-xs text-muted-foreground mt-2">
            {isLimitExceeded 
              ? "您的字符配额已用尽，请升级会员计划以获取更多配额" 
              : `还可以使用约 ${formatNumber(characterLimit - totalCharacters)} 个字符`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
