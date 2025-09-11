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
    <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-foreground mr-4">写作趋势</h3>
          {periods.map(period => (
            <Button 
              key={period.value}
              size="sm" 
              variant={currentPeriod === period.value ? "default" : "outline"}
              onClick={() => onPeriodChange(period.value)}
              className={currentPeriod === period.value 
                ? "bg-primary text-primary-foreground shadow-md" 
                : "hover:bg-primary/5 hover:border-primary/30"
              }
            >
              {period.label}
            </Button>
          ))}
        </div>
        
        <div className="flex items-center gap-8 text-sm">
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">平均</p>
            <p className="text-lg font-bold text-foreground">{periodStats.averageCharacters}</p>
            <p className="text-xs text-muted-foreground">字/日</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">最高</p>
            <p className="text-lg font-bold text-primary">{periodStats.maxCharacters}</p>
            <p className="text-xs text-muted-foreground">字</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">累计</p>
            <p className="text-lg font-bold text-foreground">{periodStats.totalCharacters.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">字</p>
          </div>
        </div>
      </div>
    </div>
  );
};