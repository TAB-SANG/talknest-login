import React, { useState } from 'react';
import { Info, Book, ChevronDown } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNovel } from '@/contexts/NovelContext';
import { useNavigate } from 'react-router-dom';

export const StatisticsHeader: React.FC = () => {
  const currentTime = new Date().toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const { novels, currentNovel, selectNovel } = useNovel();
  const navigate = useNavigate();

  const handleSelectNovel = (novelId: string) => {
    selectNovel(novelId);
  };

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