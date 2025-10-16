import React from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { DailyStats } from '@/hooks/useWritingStatistics';
interface TodayStatsCardProps {
  todayStats: DailyStats;
}
export const TodayStatsCard: React.FC<TodayStatsCardProps> = ({
  todayStats
}) => {
  const navigate = useNavigate();
  const today = new Date();
  const monthDay = `${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
  const remainingCharacters = Math.max(0, todayStats.target - todayStats.characters);
  const handleQuickWrite = () => {
    navigate('/v2/novel-library');
  };
  return <div className="bg-gradient-to-br from-primary/8 to-primary/3 rounded-2xl p-8 text-center border border-primary/20 shadow-sm hover:shadow-md transition-all duration-300">
      {/* 日期标题 */}
      <div className="mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-3 border-2 border-primary/20">
          <p className="text-2xl font-bold text-primary">{today.getDate()}</p>
        </div>
        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {monthDay} · 今日码字
        </p>
      </div>
      
      {/* 主要数字 */}
      <div className="mb-8">
        <div className="text-5xl font-bold text-primary mb-3 leading-none">
          {todayStats.characters.toLocaleString()}
        </div>
        <p className="text-lg text-muted-foreground font-medium">字</p>
      </div>

      {/* 进度条和目标 */}
      <div className="mb-6 space-y-3">
        <div className="w-full bg-secondary/50 rounded-full h-3 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary/80 h-3 rounded-full transition-all duration-500 ease-out" style={{
          width: `${Math.min(100, todayStats.characters / todayStats.target * 100)}%`
        }} />
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">0</span>
          <span className="text-xs text-muted-foreground font-medium">
            目标: {todayStats.target.toLocaleString()} 字
          </span>
          <span className="text-muted-foreground">{todayStats.target.toLocaleString()}</span>
        </div>
      </div>
      
      {/* 激励文案 */}
      
      
      {/* 快速写作按钮 */}
      
    </div>;
};