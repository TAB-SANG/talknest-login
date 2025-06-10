
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useTokenTracking } from '@/hooks/useTokenTracking';
import { AlertTriangle, TrendingUp, Zap } from 'lucide-react';

export function TokenUsageDisplay() {
  const { getUsageStats, isLoading } = useTokenTracking();
  
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-2 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const stats = getUsageStats();

  return (
    <div className="space-y-4">
      {/* 日使用量 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-500" />
            今日Token使用量
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>已使用: {stats.daily.formattedUsed}</span>
              <span>剩余: {stats.daily.formattedRemaining}</span>
            </div>
            <Progress 
              value={stats.daily.percentage * 100} 
              className="h-2"
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">
                {(stats.daily.percentage * 100).toFixed(1)}% 已使用
              </span>
              {stats.daily.percentage > 0.8 && (
                <Badge variant="destructive" className="text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  即将达限
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 月使用量 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-500" />
            本月Token使用量
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>已使用: {stats.monthly.formattedUsed}</span>
              <span>剩余: {stats.monthly.formattedRemaining}</span>
            </div>
            <Progress 
              value={stats.monthly.percentage * 100} 
              className="h-2"
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">
                {(stats.monthly.percentage * 100).toFixed(1)}% 已使用
              </span>
              {stats.monthly.percentage > 0.8 && (
                <Badge variant="destructive" className="text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  即将达限
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 费用统计 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">预估费用</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-lg font-semibold text-green-600">
            {stats.cost.formatted}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            基于DeepSeek API定价计算
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
