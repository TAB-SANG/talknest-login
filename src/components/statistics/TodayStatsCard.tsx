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
    <div className="text-center mb-8">
      <p className="text-sm text-muted-foreground mb-2">今日码字</p>
      <p className="text-6xl font-bold mb-4 text-foreground">{monthDay}</p>
      <div className="text-6xl font-bold text-primary mb-4">
        {todayStats.characters.toLocaleString()} 字
      </div>
      <p className="text-muted-foreground mb-4">
        {todayStats.characters === 0 
          ? `今天还没有开始创作，距离目标还需 ${remainingCharacters.toLocaleString()} 个字符的创作！`
          : todayStats.completed
            ? "今日目标已完成！继续保持这个节奏！"
            : `还需要 ${remainingCharacters.toLocaleString()} 字即可完成今日目标！`
        }
      </p>
      <Button onClick={handleQuickWrite} className="mt-4">
        快速写作
      </Button>
    </div>
  );
};