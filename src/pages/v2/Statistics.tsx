import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { StatisticsHeader } from '@/components/statistics/StatisticsHeader';
import { TodayStatsCard } from '@/components/statistics/TodayStatsCard';
import { TimePeriodSelector } from '@/components/statistics/TimePeriodSelector';
import { WritingTrendChart } from '@/components/statistics/WritingTrendChart';
import { GoalSettingPanel } from '@/components/statistics/GoalSettingPanel';
import { WritingCalendar } from '@/components/statistics/WritingCalendar';
import { useWritingStatistics } from '@/hooks/useWritingStatistics';

const Statistics = () => {
  const {
    isLoading,
    todayStats,
    periodStats,
    dailyData,
    goals,
    currentPeriod,
    weeklyStats,
    monthlyStats,
    updateTodayCharacters,
    updateGoals,
    setPeriod
  } = useWritingStatistics();

  if (isLoading) {
    return (
      <V2Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </V2Layout>
    );
  }

  return (
    <V2Layout>
      <div className="p-8 max-w-[1400px] mx-auto">
        {/* 顶部区域 - 左侧标题，右侧今日统计 */}
        <div className="flex items-start justify-between mb-10">
          {/* 左侧：页面标题 */}
          <div className="flex-shrink-0 max-w-md">
            <StatisticsHeader />
          </div>
          
          {/* 右侧：今日统计卡片式设计 */}
          <div className="flex items-center gap-6 bg-gradient-to-r from-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/10">
            <div className="text-center px-4 border-r border-border/50">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">今日码字</p>
              <p className="text-3xl font-bold text-primary leading-none">
                {todayStats.characters.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">字</p>
            </div>
            <div className="text-center px-4 border-r border-border/50">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">今日目标</p>
              <p className="text-3xl font-bold text-foreground leading-none">
                {todayStats.target.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">字</p>
            </div>
            <div className="text-center px-4">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">完成率</p>
              <p className="text-3xl font-bold text-primary leading-none">
                {Math.round((todayStats.characters / todayStats.target) * 100)}%
              </p>
              <div className="w-16 bg-secondary rounded-full h-1.5 mt-2 mx-auto">
                <div 
                  className="bg-primary h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (todayStats.characters / todayStats.target) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* 左侧：今日详细统计和日历 */}
          <div className="xl:col-span-4 space-y-8">
            <TodayStatsCard todayStats={todayStats} />
            <WritingCalendar dailyData={dailyData} />
          </div>

          {/* 右侧：图表和趋势 */}
          <div className="xl:col-span-8 space-y-8">
            {/* 时间选择器 */}
            <TimePeriodSelector 
              currentPeriod={currentPeriod}
              periodStats={periodStats}
              onPeriodChange={setPeriod}
            />
            
            {/* 写作趋势图表 */}
            <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
              <WritingTrendChart 
                dailyData={dailyData}
                periodStats={periodStats}
                currentPeriod={currentPeriod}
              />
            </div>
            
            {/* 目标设定面板 */}
            <GoalSettingPanel 
              goals={goals}
              todayCharacters={todayStats.characters}
              weeklyStats={weeklyStats}
              monthlyStats={monthlyStats}
              onGoalsUpdate={updateGoals}
            />
          </div>
        </div>
      </div>
    </V2Layout>
  );
};

export default Statistics;