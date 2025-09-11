import React from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { DailyStats } from '@/hooks/useWritingStatistics';

interface TodayStatsCardProps {
  todayStats: DailyStats;
}

export const TodayStatsCard: React.FC<TodayStatsCardProps> = ({ todayStats }) => {
  const navigate = useNavigate();
  const today = new Date();
  const monthDay = `${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;
  
  const remainingCharacters = Math.max(0, todayStats.target - todayStats.characters);

  const handleQuickWrite = () => {
    navigate('/v2/novel-library');
  };

  return (
    <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-6 text-center border border-primary/20">
      <div className="mb-4">
        <p className="text-lg font-semibold text-foreground mb-2">{monthDay}</p>
        <p className="text-sm text-muted-foreground">今日码字</p>
      </div>
      
      <div className="mb-6">
        <div className="text-4xl font-bold text-primary mb-2">
          {todayStats.characters.toLocaleString()}
        </div>
        <p className="text-sm text-muted-foreground">字</p>
      </div>

      <div className="mb-4">
        <div className="w-full bg-secondary rounded-full h-2 mb-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${Math.min(100, (todayStats.characters / todayStats.target) * 100)}%` 
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          目标: {todayStats.target.toLocaleString()} 字
        </p>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        {todayStats.characters === 0 
          ? `今天还没有开始创作，加油！`
          : todayStats.completed
            ? "🎉 今日目标已完成！继续保持！"
            : `还需要 ${remainingCharacters.toLocaleString()} 字`
        }
      </p>
      
      <Button onClick={handleQuickWrite} className="w-full">
        快速写作
      </Button>
    </div>
  );
};