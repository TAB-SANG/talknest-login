import React from 'react';
import { Button } from '@/components/ui/button';
import { PeriodStats } from '@/hooks/useWritingStatistics';

interface TimePeriodSelectorProps {
  currentPeriod: 7 | 15 | 30;
  periodStats: PeriodStats;
  onPeriodChange: (period: 7 | 15 | 30) => void;
}

export const TimePeriodSelector: React.FC<TimePeriodSelectorProps> = ({
  currentPeriod,
  periodStats,
  onPeriodChange
}) => {
  const periods = [
    { value: 7 as const, label: '7天' },
    { value: 15 as const, label: '15天' },
    { value: 30 as const, label: '30天' }
  ];

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        {periods.map(period => (
          <Button 
            key={period.value}
            size="sm" 
            variant={currentPeriod === period.value ? "default" : "outline"}
            onClick={() => onPeriodChange(period.value)}
            className={currentPeriod === period.value ? "bg-primary text-primary-foreground" : ""}
          >
            {period.label}
          </Button>
        ))}
      </div>
      
      <div className="flex items-center gap-6 text-sm text-muted-foreground">
        <span>{currentPeriod}日平均：{periodStats.averageCharacters}字</span>
        <span>{currentPeriod}日最高：{periodStats.maxCharacters}字</span>
        <span>{currentPeriod}日累计：{periodStats.totalCharacters.toLocaleString()}字</span>
      </div>
    </div>
  );
};