/**
 * 素材专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface MaterialConfigPanelProps {
  wordCount: number;
  onWordCountChange: (value: number) => void;
}

export function MaterialConfigPanel({
  wordCount,
  onWordCountChange,
}: MaterialConfigPanelProps) {
  const minWords = 1000;
  const maxWords = 5000;

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 素材字数 */}
      <div className="space-y-2">
        <Label htmlFor="wordCount">素材字数</Label>
        <div className="flex items-center gap-3">
          <Slider
            id="wordCount"
            min={minWords}
            max={maxWords}
            step={100}
            value={[wordCount]}
            onValueChange={(values) => onWordCountChange(values[0])}
            className="flex-1"
          />
          <span className="text-sm font-medium min-w-[60px]">{wordCount}</span>
        </div>
        <p className="text-xs text-muted-foreground">
          范围：{minWords.toLocaleString()} - {maxWords.toLocaleString()} 字
        </p>
      </div>

      {/* 生成策略说明 */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary">生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 生成方式：<span className="font-medium">单次生成</span></p>
          <p>• 字数上限：<span className="font-medium">{wordCount.toLocaleString()}</span>字</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将一次性生成约{wordCount.toLocaleString()}字的素材内容
          </p>
        </div>
      </div>
    </div>
  );
}
