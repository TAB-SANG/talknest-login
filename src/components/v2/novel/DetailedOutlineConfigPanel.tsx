/**
 * 细纲专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface DetailedOutlineConfigPanelProps {
  totalChapters: number;
  onChaptersChange: (value: number) => void;
}

export function DetailedOutlineConfigPanel({
  totalChapters,
  onChaptersChange,
}: DetailedOutlineConfigPanelProps) {
  // 固定的生成策略
  const TOTAL_WORDS = 20000; // 固定总字数2万字
  const SEGMENTS = 10; // 固定10段
  const WORDS_PER_SEGMENT = 2000; // 固定每段2000字
  const chaptersPerSegment = Math.ceil(totalChapters / SEGMENTS);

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

      {/* 生成策略预览（固定值） */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary">细纲生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 细纲总字数：<span className="font-medium">{TOTAL_WORDS.toLocaleString()}</span>字</p>
          <p>• 分段数：<span className="font-medium">{SEGMENTS}</span>段</p>
          <p>• 每段字数：<span className="font-medium">{WORDS_PER_SEGMENT.toLocaleString()}</span>字</p>
          <p>• 每段章节：约<span className="font-medium">{chaptersPerSegment}</span>章</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将分10段生成细纲，每段约2000字
          </p>
        </div>
      </div>
    </div>
  );
}
