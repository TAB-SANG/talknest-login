import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface ChapterOutlineConfigPanelProps {
  wordsPerChapter: number;
  onWordsPerChapterChange: (value: number) => void;
}

export const ChapterOutlineConfigPanel: React.FC<ChapterOutlineConfigPanelProps> = ({
  wordsPerChapter,
  onWordsPerChapterChange
}) => {
  return (
    <div className="space-y-4 p-4 border-r">
      <div>
        <h3 className="font-semibold text-sm mb-3">生成配置</h3>
        
        {/* 每章章纲字数 */}
        <div className="space-y-2 mb-4">
          <Label htmlFor="wordsPerChapter">每章章纲字数</Label>
          <Input
            id="wordsPerChapter"
            type="number"
            min={50}
            max={300}
            value={wordsPerChapter}
            onChange={(e) => {
              const value = parseInt(e.target.value) || 200;
              const clampedValue = Math.max(50, Math.min(300, value));
              onWordsPerChapterChange(clampedValue);
            }}
          />
          <p className="text-xs text-muted-foreground">
            范围：50-300字，默认200字
          </p>
        </div>

        {/* 生成策略预览 */}
        <div className="rounded-lg border p-3 bg-muted/50">
          <h4 className="font-medium text-xs mb-2">生成策略</h4>
          <div className="text-xs space-y-1">
            <p>• 每章章纲：约{wordsPerChapter}字</p>
            <p>• 适合快速了解章节大纲</p>
            <p>• 包含章节主要情节和要点</p>
          </div>
        </div>
      </div>
    </div>
  );
};
