/**
 * 细纲专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface DetailedOutlineConfigPanelProps {
  totalChapters: number;
  totalNovelWords: number;
  onChaptersChange: (value: number) => void;
  onNovelWordsChange: (value: number) => void;
}

export function DetailedOutlineConfigPanel({
  totalChapters,
  totalNovelWords,
  onChaptersChange,
  onNovelWordsChange,
}: DetailedOutlineConfigPanelProps) {
  // 固定的细纲生成策略
  const OUTLINE_TOTAL_WORDS = 20000; // 细纲固定总字数2万字
  const SEGMENTS = 10; // 固定10段
  const WORDS_PER_SEGMENT = 2000; // 固定每段2000字
  const chaptersPerSegment = Math.ceil(totalChapters / SEGMENTS);
  
  const minNovelWords = 400000;
  const maxNovelWords = 4000000;

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-sm">生成配置</h3>
      
      {/* 总章节数 */}
      <div className="space-y-2">
        <Label htmlFor="totalChapters">期望小说总章节数</Label>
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

      {/* 总小说字数 */}
      <div className="space-y-2">
        <Label htmlFor="totalNovelWords">期望小说总字数</Label>
        <Input
          id="totalNovelWords"
          type="number"
          min={minNovelWords}
          max={maxNovelWords}
          step={10000}
          value={totalNovelWords}
          onChange={(e) => onNovelWordsChange(parseInt(e.target.value) || 1000000)}
        />
        <p className="text-xs text-muted-foreground">
          范围：{minNovelWords.toLocaleString()} - {maxNovelWords.toLocaleString()} 字
        </p>
      </div>

      {/* 细纲生成策略预览（固定值） */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary">细纲生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 细纲总字数：<span className="font-medium">{OUTLINE_TOTAL_WORDS.toLocaleString()}</span>字</p>
          <p>• 分段数：<span className="font-medium">{SEGMENTS}</span>段</p>
          <p>• 每段字数：<span className="font-medium">{WORDS_PER_SEGMENT.toLocaleString()}</span>字</p>
          <p>• 每段章节：约<span className="font-medium">{chaptersPerSegment}</span>章</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将生成约{OUTLINE_TOTAL_WORDS.toLocaleString()}字的细纲，分{SEGMENTS}段，每段约{WORDS_PER_SEGMENT.toLocaleString()}字
          </p>
        </div>
      </div>
    </div>
  );
}
