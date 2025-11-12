import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Loader2, Wand2 } from 'lucide-react';
import { GenerationSettings } from '@/types/generation';

interface ContinueWritingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: GenerationSettings;
  onStartWriting: (settings: Partial<GenerationSettings>) => void;
  isGenerating: boolean;
}

const ContinueWritingDialog: React.FC<ContinueWritingDialogProps> = ({
  open,
  onOpenChange,
  settings,
  onStartWriting,
  isGenerating
}) => {
  const [wordCount, setWordCount] = useState(settings.continueWordCount);
  const [wordMargin, setWordMargin] = useState(settings.continueWordMargin);
  const [readPreviousChapters, setReadPreviousChapters] = useState(settings.continueReadPreviousChapters);
  const [readNextChapters, setReadNextChapters] = useState(settings.continueReadNextChapterOutlines);
  const [maxTokens, setMaxTokens] = useState(settings.maxContextTokens);

  useEffect(() => {
    if (open) {
      setWordCount(settings.continueWordCount);
      setWordMargin(settings.continueWordMargin);
      setReadPreviousChapters(settings.continueReadPreviousChapters);
      setReadNextChapters(settings.continueReadNextChapterOutlines);
      setMaxTokens(settings.maxContextTokens);
    }
  }, [open, settings]);

  const handleStart = () => {
    onStartWriting({
      continueWordCount: wordCount,
      continueWordMargin: wordMargin,
      continueReadPreviousChapters: readPreviousChapters,
      continueReadNextChapterOutlines: readNextChapters,
      maxContextTokens: maxTokens
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>一键续写配置</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 字数配置 */}
          <div className="space-y-2">
            <Label htmlFor="wordCount">目标字数</Label>
            <Input
              id="wordCount"
              type="number"
              min={1000}
              max={5000}
              step={100}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              1000-5000字，默认2000字
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wordMargin">字数误差</Label>
            <Input
              id="wordMargin"
              type="number"
              min={100}
              max={500}
              step={50}
              value={wordMargin}
              onChange={(e) => setWordMargin(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              ±100-500字，默认±300字
            </p>
          </div>

          {/* 上下文配置 */}
          <div className="space-y-2">
            <Label>读取前几章完整内容</Label>
            <div className="flex items-center gap-4">
              <Slider
                min={0}
                max={5}
                step={1}
                value={[readPreviousChapters]}
                onValueChange={([value]) => setReadPreviousChapters(value)}
                className="flex-1"
              />
              <span className="w-12 text-center text-sm">{readPreviousChapters}章</span>
            </div>
            <p className="text-xs text-muted-foreground">
              0-5章，用于保持风格连贯
            </p>
          </div>

          <div className="space-y-2">
            <Label>读取后几章章纲</Label>
            <div className="flex items-center gap-4">
              <Slider
                min={0}
                max={5}
                step={1}
                value={[readNextChapters]}
                onValueChange={([value]) => setReadNextChapters(value)}
                className="flex-1"
              />
              <span className="w-12 text-center text-sm">{readNextChapters}章</span>
            </div>
            <p className="text-xs text-muted-foreground">
              0-5章，用于把握情节走向
            </p>
          </div>

          {/* Token预算 */}
          <div className="space-y-2">
            <Label htmlFor="maxTokens">最大上下文Token数</Label>
            <Input
              id="maxTokens"
              type="number"
              min={10000}
              max={100000}
              step={1000}
              value={maxTokens}
              onChange={(e) => setMaxTokens(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              超过此限制将自动裁剪低优先级上下文（默认30000）
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleStart} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" />
                开始续写
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ContinueWritingDialog;
