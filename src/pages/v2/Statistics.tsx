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
      <div className="p-6 max-w-[1600px] mx-auto h-screen overflow-hidden relative">
        {/* 背景装饰 */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-primary/5 rounded-2xl -z-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-radial from-primary/8 to-transparent rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-radial from-primary/6 to-transparent rounded-full blur-2xl -z-10" />
        
        {/* 顶部区域 - 左侧标题，右侧今日统计 */}
        <div className="flex items-start justify-between mb-6">
          {/* 左侧：页面标题 */}
          <div className="flex-shrink-0">
            <StatisticsHeader />
          </div>
          
          {/* 右侧：今日统计卡片式设计 */}
          <div className="flex items-center gap-4 bg-gradient-to-r from-primary/8 to-primary/12 backdrop-blur-sm rounded-xl p-4 border border-primary/20 card-3d shadow-lg">
            <div className="text-center px-3 border-r border-border/50">
              <p className="text-xs text-muted-foreground mb-1 font-medium">今日码字</p>
              <p className="text-2xl font-bold text-primary leading-none drop-shadow-sm">
                {todayStats.characters.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">字</p>
            </div>
            <div className="text-center px-3 border-r border-border/50">
              <p className="text-xs text-muted-foreground mb-1 font-medium">今日目标</p>
              <p className="text-2xl font-bold text-foreground leading-none drop-shadow-sm">
                {todayStats.target.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">字</p>
            </div>
            <div className="text-center px-3">
              <p className="text-xs text-muted-foreground mb-1 font-medium">完成率</p>
              <p className="text-2xl font-bold text-primary leading-none drop-shadow-sm">
                {Math.round((todayStats.characters / todayStats.target) * 100)}%
              </p>
              <div className="w-12 bg-secondary/60 rounded-full h-1.5 mt-1 mx-auto shadow-inner">
                <div 
                  className="bg-gradient-to-r from-primary to-primary/80 h-1.5 rounded-full transition-all duration-700 ease-out shadow-sm"
                  style={{ width: `${Math.min(100, (todayStats.characters / todayStats.target) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 主要内容区域 */}
        <div className="grid grid-cols-12 gap-6 h-[calc(100vh-200px)]">
          {/* 左侧：今日详细统计和日历 */}
          <div className="col-span-4 space-y-4 overflow-y-auto">
            <div className="card-3d hover-lift transition-all duration-300">
              <TodayStatsCard todayStats={todayStats} />
            </div>
            <div className="card-3d hover-lift transition-all duration-300">
              <WritingCalendar dailyData={dailyData} />
            </div>
          </div>

          {/* 中间：时间选择器、写作趋势图表、小说选择器和目标设定面板 */}
          <div className="col-span-8 space-y-4">
            <div className="card-3d hover-lift transition-all duration-300">
              <TimePeriodSelector 
                currentPeriod={currentPeriod}
                periodStats={periodStats}
                onPeriodChange={setPeriod}
              />
            </div>
            <div className="card-3d hover-lift transition-all duration-300 overflow-hidden">
              <WritingTrendChart 
                dailyData={dailyData}
                periodStats={periodStats}
                currentPeriod={currentPeriod}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="card-3d hover-lift transition-all duration-300">
                <NovelSelector />
              </div>
              <div className="card-3d hover-lift transition-all duration-300">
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
        </div>
      </div>
    </V2Layout>
  );
};

export default Statistics;