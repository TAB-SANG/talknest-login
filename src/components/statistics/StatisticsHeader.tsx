import React from 'react';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export const StatisticsHeader: React.FC = () => {
  const currentTime = new Date().toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-4xl font-bold text-foreground mb-1 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          码字统计
        </h1>
        <div className="h-1 w-16 bg-gradient-to-r from-primary to-primary/50 rounded-full"></div>
      </div>
      
      <div className="flex items-start gap-2 text-sm text-muted-foreground">
        <div className="flex-1">
          <p className="leading-relaxed">
            统计所有设备字数总计<br />
            <span className="text-xs">字数更新至今天 {currentTime}</span>
          </p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="mt-0.5">
              <Info className="h-4 w-4 hover:text-primary transition-colors" />
            </TooltipTrigger>
            <TooltipContent>
              <p>字数统计包含所有设备上的创作内容</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
};