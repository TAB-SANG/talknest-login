/**
 * 大纲专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 * 支持3000-20000字，超过8000字自动启用批次生成
 */

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface OutlineConfigPanelProps {
  wordCount: number;
  onWordCountChange: (value: number) => void;
}

// 计算批次数：每批次最多8000字
const calculateBatchCount = (totalWords: number): number => {
  if (totalWords <= 8000) return 1;
  return Math.ceil(totalWords / 8000);
};

// 计算每批次字数
const calculateWordsPerBatch = (totalWords: number, batchCount: number): number => {
  return Math.ceil(totalWords / batchCount);
};

export function OutlineConfigPanel({
  wordCount,
  onWordCountChange,
}: OutlineConfigPanelProps) {
  const minWords = 3000;
  const maxWords = 20000;
  
  const batchCount = calculateBatchCount(wordCount);
  const wordsPerBatch = calculateWordsPerBatch(wordCount, batchCount);
  const isBatchMode = batchCount > 1;

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 大纲字数 */}
      <div className="space-y-2">
        <Label htmlFor="wordCount">大纲字数</Label>
        <div className="flex items-center gap-3">
          <Slider
            id="wordCount"
            min={minWords}
            max={maxWords}
            step={500}
            value={[wordCount]}
            onValueChange={(values) => onWordCountChange(values[0])}
            className="flex-1"
          />
          <span className="text-sm font-medium min-w-[70px]">{wordCount.toLocaleString()}</span>
        </div>
        <p className="text-xs text-muted-foreground">
          范围：{minWords.toLocaleString()} - {maxWords.toLocaleString()} 字
        </p>
      </div>

      {/* 生成策略说明 */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary">生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 生成方式：<span className="font-medium">{isBatchMode ? `分${batchCount}批次生成` : '单次生成'}</span></p>
          <p>• 目标字数：<span className="font-medium">{wordCount.toLocaleString()}</span>字</p>
          {isBatchMode && (
            <p>• 每批字数：<span className="font-medium">约{wordsPerBatch.toLocaleString()}</span>字</p>
          )}
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            {isBatchMode 
              ? `💡 字数超过8000字，将分${batchCount}批次自动生成，确保内容质量`
              : `💡 系统将一次性生成约${wordCount.toLocaleString()}字的大纲`
            }
          </p>
        </div>
      </div>
    </div>
  );
}

// 导出工具函数供生成逻辑使用
export { calculateBatchCount, calculateWordsPerBatch };
