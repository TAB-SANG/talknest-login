
import React from 'react';
import { RefreshCcw, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface NovelSummaryProps {
  summary: string;
  isSummaryProcessing: boolean;
  onGenerateSummary: () => Promise<void>;
}

const NovelSummary = ({
  summary,
  isSummaryProcessing,
  onGenerateSummary
}: NovelSummaryProps) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium">章节总结</h2>
        <Button 
          variant="outline" 
          size="sm" 
          className="flex items-center gap-1"
          onClick={onGenerateSummary}
          disabled={isSummaryProcessing}
        >
          {isSummaryProcessing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCcw className="h-4 w-4" />
          )}
          生成总结
        </Button>
      </div>
      <Card className="flex-1 overflow-hidden">
        <div className="p-4 bg-yellow-50 text-amber-800 rounded-t-md flex items-center">
          <span className="font-medium">摘要内容</span>
          <ChevronDown className="h-4 w-4 ml-auto" />
        </div>
        <Separator />
        <ScrollArea className="h-[calc(100%-40px)] p-4">
          {summary ? (
            <div className="whitespace-pre-wrap">
              {summary}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center text-gray-500">
              {isSummaryProcessing ? (
                <>
                  <Loader2 className="h-12 w-12 mb-4 animate-spin" />
                  <p>正在生成摘要...</p>
                </>
              ) : (
                <>
                  <RefreshCcw className="h-12 w-12 mb-4 opacity-30" />
                  <p className="mb-4">暂无摘要</p>
                  <Button 
                    onClick={onGenerateSummary}
                    variant="outline"
                  >
                    生成摘要
                  </Button>
                </>
              )}
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
};

export default NovelSummary;
