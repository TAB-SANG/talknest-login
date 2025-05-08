
import React from 'react';
import { useCharacterCount } from '@/hooks/useCharacterCount';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, RefreshCw, TrendingUp, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { cn } from '@/lib/utils';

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

  // 根据使用率返回对应的颜色
  const getUsageColorClass = () => {
    if (isLimitExceeded) return "bg-destructive/20";
    if (totalUsage > 80) return "bg-amber-100";
    if (totalUsage > 50) return "bg-primary/20";
    return "bg-primary/10";
  };

  const getProgressBarClass = () => {
    if (isLimitExceeded) return "from-red-400 to-red-600";
    if (totalUsage > 80) return "from-amber-400 to-amber-600";
    if (totalUsage > 50) return "from-primary-400 to-primary-600";
    return "from-primary-300 to-primary-500";
  };

  if (!user) {
    return (
      <div className="rounded-xl border p-4 bg-slate-50 text-center">
        <p className="text-sm text-muted-foreground">登录后查看您的字符使用情况</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className={cn(
        "rounded-xl border p-5 relative overflow-hidden",
        isLimitExceeded 
          ? "bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/30" 
          : "bg-gradient-to-br from-white to-slate-50 border-slate-200"
      )}>
        {/* 装饰圆形 */}
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br from-primary/5 to-primary/10 blur-2xl"></div>
        <div className="absolute -left-8 -bottom-8 w-24 h-24 rounded-full bg-gradient-to-br from-primary/5 to-primary/10 blur-xl"></div>
        
        <div className="flex justify-between items-center mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center",
              isLimitExceeded 
                ? "bg-destructive/10 text-destructive" 
                : "bg-primary/10 text-primary"
            )}>
              <TrendingUp className="h-4 w-4" />
            </div>
            <h3 className="font-medium text-gray-800">使用情况</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-8 w-8 rounded-full hover:bg-slate-100"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {isLimitExceeded && (
          <div className="mb-5 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm font-medium">
              您已超出字符限制，请升级会员计划
            </span>
          </div>
        )}

        <div className="space-y-5 relative z-10">
          <div className="flex justify-between items-center mb-1">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                已使用字符
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80 p-4 shadow-xl border-none">
                    <div className="space-y-2">
                      <h4 className="font-medium">字符使用说明</h4>
                      <p className="text-sm text-muted-foreground">
                        字符限额按月重置，未使用的字符不会累计至下个月。您可以提前编写离线内容，然后有计划地使用AI辅助功能。
                      </p>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              </p>
              <div className="flex items-baseline gap-2">
                <div className="flex items-baseline">
                  <span className="text-2xl font-bold bg-gradient-to-br from-gray-700 to-gray-900 bg-clip-text text-transparent">{formatNumber(totalCharacters)}</span>
                  <span className="text-sm text-muted-foreground ml-1">/ {formatNumber(characterLimit)}</span>
                </div>
              </div>
            </div>
            <Badge 
              variant={isLimitExceeded ? "destructive" : "secondary"} 
              className={cn(
                "py-1 px-2.5 text-xs font-semibold",
                !isLimitExceeded && totalUsage > 80 
                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200 hover:text-amber-800" 
                  : !isLimitExceeded && totalUsage <= 50
                  ? "bg-green-100 text-green-800 hover:bg-green-200 hover:text-green-800"
                  : !isLimitExceeded
                  ? "bg-primary/10 text-primary-700 hover:bg-primary/20 hover:text-primary-800"
                  : ""
              )}
            >
              {totalUsage}%
            </Badge>
          </div>

          <div className="relative pt-1">
            <div className="overflow-hidden h-2 text-xs flex rounded-full bg-slate-100">
              <div 
                style={{ width: `${Math.min(totalUsage, 100)}%` }} 
                className={cn(
                  "shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center rounded-full bg-gradient-to-r transition-all duration-500",
                  getProgressBarClass()
                )}
              ></div>
            </div>
          </div>

          <p className={cn(
            "text-xs mt-2 flex items-center gap-1.5",
            isLimitExceeded 
              ? "text-destructive" 
              : "text-muted-foreground"
          )}>
            {isLimitExceeded ? (
              <>
                <AlertCircle className="h-3.5 w-3.5" />
                您的字符配额已用尽，请升级会员计划以获取更多配额
              </>
            ) : (
              <>
                <span className="inline-block w-2 h-2 bg-primary/60 rounded-full"></span>
                还可以使用约 {formatNumber(characterLimit - totalCharacters)} 个字符
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
