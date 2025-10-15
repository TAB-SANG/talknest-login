import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { GenerationSettings } from '@/types/generation';

interface GenerationConfigDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: GenerationSettings;
  onSettingsChange: (settings: Partial<GenerationSettings>) => void;
}

const GenerationConfigDrawer: React.FC<GenerationConfigDrawerProps> = ({
  open,
  onOpenChange,
  settings,
  onSettingsChange
}) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>续写配置</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* 续写字数 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>续写字数</Label>
              <span className="text-sm text-muted-foreground">
                {settings.continueWordCount}字
              </span>
            </div>
            <Slider
              min={1000}
              max={5000}
              step={100}
              value={[settings.continueWordCount]}
              onValueChange={([value]) =>
                onSettingsChange({ continueWordCount: value })
              }
            />
            <p className="text-xs text-muted-foreground">
              每次续写生成的目标字数（1000-5000字）
            </p>
          </div>

          {/* 字数误差 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>字数误差范围</Label>
              <span className="text-sm text-muted-foreground">
                ±{settings.continueWordMargin}字
              </span>
            </div>
            <Slider
              min={100}
              max={500}
              step={50}
              value={[settings.continueWordMargin]}
              onValueChange={([value]) =>
                onSettingsChange({ continueWordMargin: value })
              }
            />
            <p className="text-xs text-muted-foreground">
              允许生成字数的浮动范围
            </p>
          </div>

          {/* 向前读取章节数 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>向前读取章节数</Label>
              <span className="text-sm text-muted-foreground">
                {settings.continueReadPreviousChapters}章
              </span>
            </div>
            <Slider
              min={0}
              max={5}
              step={1}
              value={[settings.continueReadPreviousChapters]}
              onValueChange={([value]) =>
                onSettingsChange({ continueReadPreviousChapters: value })
              }
            />
            <p className="text-xs text-muted-foreground">
              读取前面几章的完整内容，用于保持风格连贯（0-5章）
            </p>
          </div>

          {/* 向后读取章节数 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>向后读取章节数</Label>
              <span className="text-sm text-muted-foreground">
                {settings.continueReadNextChapters}章
              </span>
            </div>
            <Slider
              min={0}
              max={5}
              step={1}
              value={[settings.continueReadNextChapters]}
              onValueChange={([value]) =>
                onSettingsChange({ continueReadNextChapters: value })
              }
            />
            <p className="text-xs text-muted-foreground">
              读取后面几章的章纲，用于把握情节走向（0-5章）
            </p>
          </div>

          {/* 最大Token数 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>最大上下文Token</Label>
              <span className="text-sm text-muted-foreground">
                {settings.maxContextTokens}
              </span>
            </div>
            <Slider
              min={10000}
              max={100000}
              step={5000}
              value={[settings.maxContextTokens]}
              onValueChange={([value]) =>
                onSettingsChange({ maxContextTokens: value })
              }
            />
            <p className="text-xs text-muted-foreground">
              超过此限制将自动裁剪低优先级上下文
            </p>
          </div>

          {/* 自定义提示词 */}
          <div className="space-y-3">
            <Label>自定义提示词（可选）</Label>
            <Textarea
              placeholder="例如：注意保持主角性格，加强动作描写..."
              className="min-h-[100px]"
              value={settings.customPrompt || ''}
              onChange={(e) =>
                onSettingsChange({ customPrompt: e.target.value })
              }
            />
            <p className="text-xs text-muted-foreground">
              添加额外的写作要求或指导
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default GenerationConfigDrawer;
