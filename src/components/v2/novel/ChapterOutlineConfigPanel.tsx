/**
 * 章纲专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface ChapterOutlineConfigPanelProps {
  totalChapters: number;
  onTotalChaptersChange: (value: number) => void;
}

export function ChapterOutlineConfigPanel({
  totalChapters,
  onTotalChaptersChange,
}: ChapterOutlineConfigPanelProps) {
  const minChapters = 1;
  const maxChapters = 1000;
  const wordsPerChapter = 200; // 每章固定100-300字，中间值200
  const chaptersPerBatch = 10; // 每批10章
  const totalBatches = Math.ceil(totalChapters / chaptersPerBatch);

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 章节数 */}
      <div className="space-y-2">
        <Label htmlFor="totalChapters">章节数</Label>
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
          <p>• 每章字数：<span className="font-medium">100-300</span>字（约{wordsPerChapter}字）</p>
          <p>• 每批章节：<span className="font-medium">{chaptersPerBatch}</span>章</p>
          <p>• 总批次数：<span className="font-medium">{totalBatches}</span>批</p>
          <p>• 总章节数：<span className="font-medium">{totalChapters}</span>章</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将生成{totalChapters}章的章纲，分{totalBatches}批，每批{chaptersPerBatch}章
          </p>
        </div>
      </div>
    </div>
  );
}
