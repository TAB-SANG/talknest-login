/**
 * 细纲专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface DetailedOutlineConfigPanelProps {
  totalChapters: number;
  totalWords: number;
  onChaptersChange: (value: number) => void;
  onWordsChange: (value: number) => void;
}

export function DetailedOutlineConfigPanel({
  totalChapters,
  totalWords,
  onChaptersChange,
  onWordsChange,
}: DetailedOutlineConfigPanelProps) {
  const minWords = 400000;
  const maxWords = 4000000;
  const wordsPerSegment = Math.floor(totalWords / 10);
  const chaptersPerSegment = Math.ceil(totalChapters / 10);

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 总章节数 */}
      <div className="space-y-2">
        <Label htmlFor="totalChapters">总章节数</Label>
        <Input
          id="totalChapters"
          type="number"
          min={1}
          value={totalChapters}
          onChange={(e) => onChaptersChange(parseInt(e.target.value) || 1000)}
        />
        <p className="text-xs text-muted-foreground">
          例如：1000章小说
        </p>
      </div>

      {/* 总字数 */}
      <div className="space-y-2">
        <Label htmlFor="totalWords">总字数</Label>
        <Input
          id="totalWords"
          type="number"
          min={minWords}
          max={maxWords}
          step={10000}
          value={totalWords}
          onChange={(e) => onWordsChange(parseInt(e.target.value) || 1000000)}
        />
        <p className="text-xs text-muted-foreground">
          范围：{minWords.toLocaleString()} - {maxWords.toLocaleString()} 字
        </p>
      </div>

      {/* 生成策略预览 */}
      <div className="rounded-lg border p-3 bg-muted/50">
        <h4 className="font-medium text-xs mb-2">生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 总段数：10段</p>
          <p>• 每段字数：约{wordsPerSegment.toLocaleString()}字</p>
          <p>• 每段章节：约{chaptersPerSegment}章</p>
        </div>
      </div>
    </div>
  );
}
