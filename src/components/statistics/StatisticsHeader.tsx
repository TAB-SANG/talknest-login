import React from 'react';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export const StatisticsHeader: React.FC = () => {
  const currentTime = new Date().toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <div className="space-y-2">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1">
          码字统计
        </h1>
        <div className="h-0.5 w-12 bg-primary rounded-full"></div>
      </div>
      
      <div className="text-sm text-muted-foreground">
        <p>
          统计所有设备字数总计<br />
          <span className="text-xs">字数更新至今天 {currentTime}</span>
        </p>
      </div>
    </div>
  );
};