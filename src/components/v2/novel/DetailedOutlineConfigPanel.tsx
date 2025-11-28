/**
 * 卷岗专用配置面板
 * 显示在FullScreenGenerationDialog左侧
 */

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';

interface DetailedOutlineConfigPanelProps {
  totalChapters: number;
  totalNovelWords: number;
  volumeCount: number;
  wordsPerVolume: number;
  onChaptersChange: (value: number) => void;
  onNovelWordsChange: (value: number) => void;
  onVolumeCountChange: (value: number) => void;
  onWordsPerVolumeChange: (value: number) => void;
}

export function DetailedOutlineConfigPanel({
  totalChapters,
  totalNovelWords,
  volumeCount,
  wordsPerVolume,
  onChaptersChange,
  onNovelWordsChange,
  onVolumeCountChange,
  onWordsPerVolumeChange,
}: DetailedOutlineConfigPanelProps) {
  const chaptersPerVolume = Math.ceil(totalChapters / volumeCount);
  const totalOutlineWords = volumeCount * wordsPerVolume;
  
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

      {/* 分卷数配置 */}
      <div className="space-y-2">
        <Label htmlFor="volumeCount">分卷数量</Label>
        <div className="flex items-center gap-4">
          <Slider
            id="volumeCount"
            min={3}
            max={8}
            step={1}
            value={[volumeCount]}
            onValueChange={(values) => onVolumeCountChange(values[0])}
            className="flex-1"
          />
          <span className="text-sm font-medium w-12 text-right">{volumeCount}卷</span>
        </div>
        <p className="text-xs text-muted-foreground">
          可调节范围：3-8卷
        </p>
      </div>

      {/* 每卷字数配置 */}
      <div className="space-y-2">
        <Label htmlFor="wordsPerVolume">每卷字数</Label>
        <div className="flex items-center gap-4">
          <Slider
            id="wordsPerVolume"
            min={2000}
            max={4000}
            step={100}
            value={[wordsPerVolume]}
            onValueChange={(values) => onWordsPerVolumeChange(values[0])}
            className="flex-1"
          />
          <span className="text-sm font-medium w-20 text-right">{wordsPerVolume.toLocaleString()}字</span>
        </div>
        <p className="text-xs text-muted-foreground">
          可调节范围：2000-4000字
        </p>
      </div>

      {/* 卷岗生成策略预览 */}
      <div className="rounded-lg border p-3 bg-primary/5 border-primary/20">
        <h4 className="font-medium text-xs mb-2 text-primary">卷岗生成策略</h4>
        <div className="text-xs space-y-1">
          <p>• 卷岗总字数：<span className="font-medium">{totalOutlineWords.toLocaleString()}</span>字</p>
          <p>• 分卷数：<span className="font-medium">{volumeCount}</span>卷</p>
          <p>• 每卷字数：<span className="font-medium">{wordsPerVolume.toLocaleString()}</span>字</p>
          <p>• 每卷章节：约<span className="font-medium">{chaptersPerVolume}</span>章</p>
        </div>
        <div className="mt-2 pt-2 border-t border-primary/10">
          <p className="text-xs text-muted-foreground">
            💡 系统将生成约{totalOutlineWords.toLocaleString()}字的卷岗，分{volumeCount}卷，每卷约{wordsPerVolume.toLocaleString()}字
          </p>
        </div>
      </div>
    </div>
  );
}
