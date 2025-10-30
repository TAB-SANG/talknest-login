/**
 * 仿写专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';

interface ImitationConfigPanelProps {
  wordsPerChapter: number;
  totalChapters: number;
  onWordsPerChapterChange: (value: number) => void;
  onTotalChaptersChange: (value: number) => void;
}

export function ImitationConfigPanel({
  wordsPerChapter,
  totalChapters,
  onWordsPerChapterChange,
  onTotalChaptersChange,
}: ImitationConfigPanelProps) {
  const minWordsPerChapter = 1000;
  const maxWordsPerChapter = 4000;
  const minChapters = 1;
  const maxChapters = 100;

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 每章字数 */}
      <div className="space-y-2">
        <Label htmlFor="wordsPerChapter">每章字数</Label>
        <div className="flex items-center gap-3">
          <Slider
            id="wordsPerChapter"
            min={minWordsPerChapter}
            max={maxWordsPerChapter}
            step={100}
            value={[wordsPerChapter]}
            onValueChange={(values) => onWordsPerChapterChange(values[0])}
            className="flex-1"
          />
          <span className="text-sm font-medium min-w-[60px]">{wordsPerChapter}</span>
        </div>
        <p className="text-xs text-muted-foreground">
          范围：{minWordsPerChapter.toLocaleString()} - {maxWordsPerChapter.toLocaleString()} 字
        </p>
      </div>

      {/* 生成章数 */}
      <div className="space-y-2">
        <Label htmlFor="totalChapters">生成章数</Label>
        <Input
          id="totalChapters"
          type="number"
          min={minChapters}
          max={maxChapters}
          value={totalChapters}
          onChange={(e) => {
            const value = parseInt(e.target.value) || minChapters;
            onTotalChaptersChange(Math.max(minChapters, Math.min(maxChapters, value)));
          }}
        />
        <p className="text-xs text-muted-foreground">
          范围：{minChapters} - {maxChapters} 章
        </p>
      </div>

      {/* 生成策略说明 */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary">生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 生成方式：<span className="font-medium">批量生成</span></p>
          <p>• 每章字数：<span className="font-medium">{wordsPerChapter.toLocaleString()}</span>字</p>
          <p>• 生成章数：<span className="font-medium">{totalChapters}</span>章</p>
          <p>• 总批次数：<span className="font-medium">{totalChapters}</span>批</p>
          <p>• 总字数：约<span className="font-medium">{(wordsPerChapter * totalChapters).toLocaleString()}</span>字</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将生成{totalChapters}章内容，每章约{wordsPerChapter.toLocaleString()}字
          </p>
        </div>
      </div>
    </div>
  );
}
