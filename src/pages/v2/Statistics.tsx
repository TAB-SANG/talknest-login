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
      <div className="p-6 max-w-7xl mx-auto">
        {/* 顶部区域 - 统计标题和今日数据 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* 左侧：页面标题 */}
          <div className="lg:col-span-1">
            <StatisticsHeader />
          </div>
          
          {/* 右侧：今日统计简要信息 */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-end gap-8">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">今日码字</p>
                <p className="text-3xl font-bold text-primary">
                  {todayStats.characters.toLocaleString()} 字
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">今日目标</p>
                <p className="text-3xl font-bold text-foreground">
                  {todayStats.target.toLocaleString()} 字
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">完成率</p>
                <p className="text-3xl font-bold text-primary">
                  {Math.round((todayStats.characters / todayStats.target) * 100)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：今日详细统计 */}
          <div className="lg:col-span-1 space-y-6">
            <TodayStatsCard todayStats={todayStats} />
            <WritingCalendar dailyData={dailyData} />
          </div>

          {/* 右侧：图表和趋势 */}
          <div className="lg:col-span-2 space-y-6">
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