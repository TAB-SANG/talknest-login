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
      <div className="space-y-6">
        {/* 页面标题 */}
        <StatisticsHeader />

        {/* 主要布局 - 左右分栏 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：今日统计和日历 */}
          <div className="space-y-6">
            {/* 今日统计 */}
            <TodayStatsCard todayStats={todayStats} />
            
            {/* 日历 */}
            <WritingCalendar dailyData={dailyData} />
          </div>

          {/* 右侧：图表和目标面板 */}
          <div className="space-y-6">
            {/* 时间选择器 */}
            <TimePeriodSelector 
              currentPeriod={currentPeriod}
              periodStats={periodStats}
              onPeriodChange={setPeriod}
            />
            
            {/* 写作趋势图表 */}
            <WritingTrendChart 
              dailyData={dailyData}
              periodStats={periodStats}
              currentPeriod={currentPeriod}
            />
            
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