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
    <>
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              码字统计
            </h1>
            <div className="h-0.5 w-12 bg-primary rounded-full"></div>
          </div>
          
          <div className="text-right">
            <div className="bg-white rounded-lg border p-3 min-w-[140px]">
              <div className="mb-3">
                <label className="text-xs text-muted-foreground block mb-1">选择小说：</label>
                <Select
                  value={currentNovel?.id || ''}
                  onValueChange={handleSelectNovel}
                >
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue placeholder="选择小说" />
                  </SelectTrigger>
                  <SelectContent>
                    {novels.map((novel) => (
                      <SelectItem key={novel.id} value={novel.id} className="text-xs">
                        {novel.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="w-16 h-20 bg-gradient-to-b from-blue-400 to-blue-600 rounded border overflow-hidden mb-2">
                  {currentNovel ? (
                    <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                      {currentNovel.title.slice(0, 2)}
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
                      封面
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-foreground">
                    {currentNovel ? currentNovel.title : '天下第一深客'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    三部作品
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-sm text-muted-foreground">
          <p>
            统计所有设备字数总计<br />
            <span className="text-xs">字数更新至今天 {currentTime}</span>
          </p>
        </div>
      </div>
    </>
  );
};