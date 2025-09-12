import React from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { StatisticsHeader } from '@/components/statistics/StatisticsHeader';
import { NovelSelector } from '@/components/statistics/NovelSelector';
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
      <div className="p-6 max-w-[1600px] mx-auto h-screen overflow-hidden">
        {/* 顶部区域 - 左侧标题，右侧今日统计 */}
        <div className="flex items-start justify-between mb-6">
          {/* 左侧：页面标题 */}
          <div className="flex-shrink-0">
            <StatisticsHeader />
          </div>
          
          {/* 右侧：今日统计卡片式设计 */}
          <div className="flex items-center gap-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl p-4 border border-primary/10">
            <div className="text-center px-3 border-r border-border/50">
              <p className="text-xs text-muted-foreground mb-1">今日码字</p>
              <p className="text-2xl font-bold text-primary leading-none">
                {todayStats.characters.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">字</p>
            </div>
            <div className="text-center px-3 border-r border-border/50">
              <p className="text-xs text-muted-foreground mb-1">今日目标</p>
              <p className="text-2xl font-bold text-foreground leading-none">
                {todayStats.target.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">字</p>
            </div>
            <div className="text-center px-3">
              <p className="text-xs text-muted-foreground mb-1">完成率</p>
              <p className="text-2xl font-bold text-primary leading-none">
                {Math.round((todayStats.characters / todayStats.target) * 100)}%
              </p>
              <div className="w-12 bg-secondary rounded-full h-1 mt-1 mx-auto">
                <div 
                  className="bg-primary h-1 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (todayStats.characters / todayStats.target) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="space-y-6">
          {/* 上半部分：左侧统计和日历，右侧趋势图表和小说选择器 */}
          <div className="grid grid-cols-12 gap-6 h-[calc(50vh-100px)]">
            {/* 左侧：今日详细统计和日历 */}
            <div className="col-span-4 space-y-4 overflow-y-auto">
              <TodayStatsCard todayStats={todayStats} />
              <WritingCalendar dailyData={dailyData} />
            </div>

            {/* 右侧：时间选择器、写作趋势图表和小说选择器 */}
            <div className="col-span-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <TimePeriodSelector 
                    currentPeriod={currentPeriod}
                    periodStats={periodStats}
                    onPeriodChange={setPeriod}
                  />
                </div>
                <div className="flex-shrink-0">
                  <NovelSelector />
                </div>
              </div>
              <WritingTrendChart 
                dailyData={dailyData}
                periodStats={periodStats}
                currentPeriod={currentPeriod}
              />
            </div>
          </div>
          
          {/* 下半部分：目标设定面板 */}
          <div className="h-[calc(50vh-100px)] overflow-y-auto">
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