/**
 * 细纲生成配置对话框
 */

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { validateDetailedOutlineConfig } from '@/types/detailedOutline';

interface DetailedOutlineConfigDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (totalChapters: number, totalWords: number, outlineContent: string) => void;
  outlineContent: string; // 大纲内容
}

export function DetailedOutlineConfigDialog({
  open,
  onClose,
  onConfirm,
  outlineContent
}: DetailedOutlineConfigDialogProps) {
  const [totalChapters, setTotalChapters] = useState<number>(100);
  const [totalWords, setTotalWords] = useState<number>(100000);

  const minWords = totalChapters * 1000;
  const maxWords = totalChapters * 5000;
  const wordsPerSegment = Math.floor(totalWords / 10);

  const handleConfirm = () => {
    // 验证配置
    const validation = validateDetailedOutlineConfig(totalChapters, totalWords);
    
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    if (!outlineContent || outlineContent.trim() === '') {
      toast.error('请先提供大纲内容');
      return;
    }

    onConfirm(totalChapters, totalWords, outlineContent);
  };

  const handleChaptersChange = (value: string) => {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num > 0) {
      setTotalChapters(num);
      // 自动调整字数到合理范围
      const newMinWords = num * 1000;
      const newMaxWords = num * 5000;
      if (totalWords < newMinWords) {
        setTotalWords(newMinWords);
      } else if (totalWords > newMaxWords) {
        setTotalWords(newMaxWords);
      }
    }
  };

  const handleWordsChange = (value: string) => {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num > 0) {
      setTotalWords(num);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>细纲生成配置</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 总章节数 */}
          <div className="space-y-2">
            <Label htmlFor="totalChapters">总章节数</Label>
            <Input
              id="totalChapters"
              type="number"
              min={1}
              value={totalChapters}
              onChange={(e) => handleChaptersChange(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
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
              value={totalWords}
              onChange={(e) => handleWordsChange(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              可选范围：{minWords.toLocaleString()} - {maxWords.toLocaleString()} 字
            </p>
          </div>

          {/* 生成策略预览 */}
          <div className="rounded-lg border p-4 space-y-2 bg-muted/50">
            <h4 className="font-medium text-sm">生成策略预览</h4>
            <div className="text-sm space-y-1">
              <p>• 总段数：<span className="font-medium">10段</span></p>
              <p>• 每段字数：约<span className="font-medium">{wordsPerSegment.toLocaleString()}</span>字</p>
              <p>• 每段章节范围：约<span className="font-medium">{Math.ceil(totalChapters / 10)}</span>章</p>
              <p className="text-muted-foreground text-xs mt-2">
                例如：1-{Math.ceil(totalChapters / 10)}章，{Math.ceil(totalChapters / 10) + 1}-{Math.ceil(totalChapters / 10) * 2}章...
              </p>
            </div>
          </div>

          {/* 自动执行提示 */}
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
            <p className="text-sm text-primary">
              ✨ 点击"确定生成"后，将自动依次生成所有10段细纲，无需再次点击
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleConfirm}>
            确定生成
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
