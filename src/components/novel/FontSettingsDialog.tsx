import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FontSettings {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  lineWidth: number;
  autoSpacing: boolean;
}

interface FontSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSettingsChange: (settings: FontSettings) => void;
}

const FontSettingsDialog: React.FC<FontSettingsDialogProps> = ({
  open,
  onOpenChange,
  onSettingsChange
}) => {
  const [settings, setSettings] = useState<FontSettings>(() => {
    const saved = localStorage.getItem('fontSettings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // If parsing fails, use defaults
      }
    }
    return {
      fontFamily: 'FangSong',
      fontSize: 16,
      lineHeight: 1.8,
      lineWidth: 800,
      autoSpacing: true
    };
  });

  const fontOptions = [
    { value: 'FangSong', label: '方正仿宋' },
    { value: 'KaiTi', label: '楷体' },
    { value: 'SimSun', label: '宋体' },
    { value: 'SimHei', label: '黑体' },
    { value: 'Microsoft YaHei', label: '微软雅黑' },
    { value: 'PingFang SC', label: '苹方' }
  ];

  const updateSetting = <K extends keyof FontSettings>(key: K, value: FontSettings[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('fontSettings', JSON.stringify(newSettings));
    onSettingsChange(newSettings);
  };

  useEffect(() => {
    onSettingsChange(settings);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">字体设置</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* 字体选择 */}
          <div className="space-y-2">
            <label className="text-xs font-medium">字体</label>
            <Select value={settings.fontFamily} onValueChange={(value) => updateSetting('fontFamily', value)}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fontOptions.map((font) => (
                  <SelectItem key={font.value} value={font.value} className="text-xs">
                    {font.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 字号 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">字号</label>
              <span className="text-xs text-muted-foreground">{settings.fontSize}px</span>
            </div>
            <Slider
              value={[settings.fontSize]}
              onValueChange={([value]) => updateSetting('fontSize', value)}
              max={24}
              min={12}
              step={1}
              className="w-full"
            />
          </div>

          {/* 行高 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">行高</label>
              <span className="text-xs text-muted-foreground">{settings.lineHeight}</span>
            </div>
            <Slider
              value={[settings.lineHeight]}
              onValueChange={([value]) => updateSetting('lineHeight', value)}
              max={3}
              min={1}
              step={0.1}
              className="w-full"
            />
          </div>

          {/* 行宽 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">行宽</label>
              <span className="text-xs text-muted-foreground">{settings.lineWidth}px</span>
            </div>
            <Slider
              value={[settings.lineWidth]}
              onValueChange={([value]) => updateSetting('lineWidth', value)}
              max={1200}
              min={400}
              step={50}
              className="w-full"
            />
          </div>

          {/* 段落自动空一行 */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="autoSpacing"
              checked={settings.autoSpacing}
              onCheckedChange={(checked) => updateSetting('autoSpacing', Boolean(checked))}
            />
            <label htmlFor="autoSpacing" className="text-xs font-medium">
              段落自动空一行
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            关闭
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FontSettingsDialog;