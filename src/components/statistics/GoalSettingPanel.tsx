import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Settings, TrendingUp, TrendingDown } from 'lucide-react';
import { WritingGoals, PeriodStats } from '@/hooks/useWritingStatistics';

interface GoalSettingPanelProps {
  goals: WritingGoals;
  todayCharacters: number;
  weeklyStats: PeriodStats;
  monthlyStats: PeriodStats;
  onGoalsUpdate: (goals: Partial<WritingGoals>) => void;
}

export const GoalSettingPanel: React.FC<GoalSettingPanelProps> = ({
  goals,
  todayCharacters,
  weeklyStats,
  monthlyStats,
  onGoalsUpdate
}) => {
  const [tempGoals, setTempGoals] = useState(goals);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const todayProgress = Math.min(100, (todayCharacters / goals.dailyTarget) * 100);
  const weekProgress = Math.min(100, (weeklyStats.totalCharacters / goals.weeklyTarget) * 100);
  const monthProgress = Math.min(100, (monthlyStats.totalCharacters / goals.monthlyTarget) * 100);

  const handleSaveGoals = () => {
    onGoalsUpdate(tempGoals);
    setIsDialogOpen(false);
  };

  // 计算与上月的差异（这里简化处理，实际应该从数据库获取上月数据）
  const monthlyDifference = 3; // 示例数据
  const isIncrease = monthlyDifference > 0;

  return (
    <div className="space-y-6">
      {/* 小说信息 */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="w-16 h-20 mx-auto bg-gradient-to-br from-primary/20 to-primary/40 rounded border-2 border-primary/30 flex items-center justify-center">
              <span className="text-xs text-primary font-medium">小说封面</span>
            </div>
            <div>
              <h3 className="font-medium text-sm">天下第一读者</h3>
              <p className="text-xs text-muted-foreground">当前作品</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 月目标 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">9月目标码字</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="text-2xl font-bold mb-2">
              {Math.round(goals.monthlyTarget / 30).toLocaleString()}字/天
            </div>
            <div className="flex items-center justify-center gap-1 text-sm">
              <span className="text-muted-foreground">比上月</span>
              <span className={`flex items-center gap-1 ${isIncrease ? 'text-red-500' : 'text-green-500'}`}>
                {isIncrease ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {Math.abs(monthlyDifference)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 进度统计 */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{goals.dailyTarget.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">字数 / 天</p>
            </div>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>今日目标：{goals.dailyTarget.toLocaleString()}字</span>
                  <span>{todayProgress.toFixed(0)}%</span>
                </div>
                <Progress value={todayProgress} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>本周</span>
                  <span>{weekProgress.toFixed(0)}%</span>
                </div>
                <Progress value={weekProgress} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>本月</span>
                  <span>{monthProgress.toFixed(0)}%</span>
                </div>
                <Progress value={monthProgress} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 设置按钮 */}
      <Card>
        <CardContent className="pt-6">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="w-full">
                <Settings className="h-4 w-4 mr-2" />
                设置计划
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>设置写作目标</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="daily">每日目标（字）</Label>
                  <Input
                    id="daily"
                    type="number"
                    value={tempGoals.dailyTarget}
                    onChange={(e) => setTempGoals(prev => ({ 
                      ...prev, 
                      dailyTarget: parseInt(e.target.value) || 0 
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="weekly">每周目标（字）</Label>
                  <Input
                    id="weekly"
                    type="number"
                    value={tempGoals.weeklyTarget}
                    onChange={(e) => setTempGoals(prev => ({ 
                      ...prev, 
                      weeklyTarget: parseInt(e.target.value) || 0 
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="monthly">每月目标（字）</Label>
                  <Input
                    id="monthly"
                    type="number"
                    value={tempGoals.monthlyTarget}
                    onChange={(e) => setTempGoals(prev => ({ 
                      ...prev, 
                      monthlyTarget: parseInt(e.target.value) || 0 
                    }))}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveGoals} className="flex-1">
                    保存
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setTempGoals(goals);
                      setIsDialogOpen(false);
                    }}
                    className="flex-1"
                  >
                    取消
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};