import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ChapterOutlineConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartGeneration: (totalChapters: number, outlineContent: string) => void;
}

export const ChapterOutlineConfigDialog: React.FC<ChapterOutlineConfigDialogProps> = ({
  open,
  onOpenChange,
  onStartGeneration
}) => {
  const [totalChapters, setTotalChapters] = useState(100);
  const [outlineContent, setOutlineContent] = useState('');

  const handleStart = () => {
    if (!outlineContent.trim()) {
      toast.error('请输入大纲内容');
      return;
    }

    if (totalChapters < 1 || totalChapters > 1000) {
      toast.error('章节数量必须在 1-1000 之间');
      return;
    }

    onStartGeneration(totalChapters, outlineContent);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>章纲生成配置</DialogTitle>
          <DialogDescription>
            配置章纲生成参数，系统将批量生成所有章节大纲
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="totalChapters">总章节数</Label>
            <Input
              id="totalChapters"
              type="number"
              min="1"
              max="1000"
              value={totalChapters}
              onChange={(e) => setTotalChapters(parseInt(e.target.value) || 100)}
            />
            <p className="text-xs text-muted-foreground">
              范围：1-1000章
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="outlineContent">大纲内容</Label>
            <textarea
              id="outlineContent"
              className="w-full h-32 p-2 border rounded-md"
              value={outlineContent}
              onChange={(e) => setOutlineContent(e.target.value)}
              placeholder="请输入完整大纲内容..."
            />
          </div>

          <div className="p-3 bg-muted rounded-lg space-y-1">
            <p className="text-sm font-medium">生成说明：</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• 系统将为每一章逐个生成详细大纲</li>
              <li>• 支持断点续传，可随时暂停和继续</li>
              <li>• 生成内容实时显示，可随时保存</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleStart}>
            开始生成
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
