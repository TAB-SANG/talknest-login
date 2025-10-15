/**
 * 细纲生成配置对话框 - 第一步：选择上下文和配置
 */

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { validateDetailedOutlineConfig } from '@/types/detailedOutline';
import UniversalContextSelector, { ContextType } from '@/components/common/UniversalContextSelector';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

export interface DetailedOutlineConfig {
  outlineContent: string;
  totalChapters: number;
  totalWords: number;
  contexts: ContextItem[];
}

interface DetailedOutlineConfigDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (config: DetailedOutlineConfig) => void;
}

export function DetailedOutlineConfigDialog({
  open,
  onClose,
  onConfirm,
}: DetailedOutlineConfigDialogProps) {
  const [outlineContent, setOutlineContent] = useState('');
  const [totalChapters, setTotalChapters] = useState<number>(1000);
  const [totalWords, setTotalWords] = useState<number>(1000000);
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);

  const availableContextTypes: ContextType[] = [
    'outline', 'chapter', 'detailed', 'novel'
  ];

  const minWords = 400000;
  const maxWords = 4000000;
  const wordsPerSegment = Math.floor(totalWords / 10);

  // 重置状态
  useEffect(() => {
    if (!open) {
      setOutlineContent('');
      setTotalChapters(1000);
      setTotalWords(1000000);
      setSelectedContexts([]);
    }
  }, [open]);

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

    onConfirm({
      outlineContent,
      totalChapters,
      totalWords,
      contexts: selectedContexts
    });
  };

  const handleChaptersChange = (value: string) => {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num > 0) {
      setTotalChapters(num);
      // 确保字数在400000-4000000范围内
      const newMinWords = 400000;
      const newMaxWords = 4000000;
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
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>细纲生成配置 - 选择上下文和参数</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* 上下文选择器 */}
          <div>
            <Label className="text-base font-semibold mb-3 block">选择上下文内容</Label>
            <UniversalContextSelector
              onContextChange={setSelectedContexts}
              selectedContexts={selectedContexts}
              availableTypes={availableContextTypes}
              libraryType="detailed"
            />
          </div>

          {/* 大纲内容 */}
          <div className="space-y-2">
            <Label htmlFor="outlineContent" className="text-base font-semibold">
              大纲内容 <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="outlineContent"
              value={outlineContent}
              onChange={(e) => setOutlineContent(e.target.value)}
              placeholder="请输入完整的大纲内容，将基于此生成细纲..."
              rows={8}
              className="min-h-[200px] font-mono"
            />
          </div>

          {/* 总章节数 */}
          <div className="space-y-2">
            <Label htmlFor="totalChapters" className="text-base font-semibold">总章节数</Label>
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
            <Label htmlFor="totalWords" className="text-base font-semibold">总字数</Label>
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

          {/* 提示信息 */}
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
            <p className="text-sm text-primary">
              ✨ 点击"下一步"后，将进入对话界面，您可以随时调整生成策略
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleConfirm}>
            下一步：开始生成
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
