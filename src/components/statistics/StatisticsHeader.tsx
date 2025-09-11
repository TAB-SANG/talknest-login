import React, { useState } from 'react';
import { Info, Book, ChevronDown } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { useNovel } from '@/contexts/NovelContext';
import { useNavigate } from 'react-router-dom';
import NovelSelectionDialog from '@/components/dashboard/NovelSelectionDialog';

export const StatisticsHeader: React.FC = () => {
  const currentTime = new Date().toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const { novels, currentNovel, selectNovel } = useNovel();
  const navigate = useNavigate();
  const [showNovelDialog, setShowNovelDialog] = useState(false);

  const handleSelectNovel = (novelId: string) => {
    selectNovel(novelId);
    setShowNovelDialog(false);
  };

  const handleViewNovel = () => {
    if (currentNovel) {
      navigate(`/novel/${currentNovel.id}`);
    }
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
            <div className="text-xs text-muted-foreground mb-1">作品</div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowNovelDialog(true)}
              className="h-auto p-2 min-h-[60px] flex flex-col items-center gap-1"
            >
              {currentNovel ? (
                <>
                  <Book className="h-4 w-4" />
                  <span className="text-xs max-w-[80px] truncate">{currentNovel.title}</span>
                </>
              ) : (
                <>
                  <Book className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">选择作品</span>
                </>
              )}
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </Button>
            {currentNovel && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleViewNovel}
                className="mt-1 text-xs h-6 px-2"
              >
                查看详情
              </Button>
            )}
          </div>
        </div>
        
        <div className="text-sm text-muted-foreground">
          <p>
            统计所有设备字数总计<br />
            <span className="text-xs">字数更新至今天 {currentTime}</span>
          </p>
        </div>
      </div>

      <NovelSelectionDialog
        isOpen={showNovelDialog}
        onClose={() => setShowNovelDialog(false)}
        novels={novels}
        onSelectNovel={handleSelectNovel}
      />
    </>
  );
};