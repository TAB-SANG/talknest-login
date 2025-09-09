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
import { Bold, Palette } from 'lucide-react';

interface FontSettings {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  lineWidth: number;
  autoSpacing: boolean;
  fontWeight: boolean;
  textColor: string;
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
        const parsed = JSON.parse(saved);
        // Ensure new properties exist
        return {
          fontFamily: 'FangSong',
          fontSize: 16,
          lineHeight: 1.8,
          lineWidth: 800,
          autoSpacing: true,
          fontWeight: false,
          textColor: '#000000',
          ...parsed
        };
      } catch {
        // If parsing fails, use defaults
      }
    }
    return {
      fontFamily: 'FangSong',
      fontSize: 16,
      lineHeight: 1.8,
      lineWidth: 800,
      autoSpacing: true,
      fontWeight: false,
      textColor: '#000000'
    };
  });

  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  const fontOptions = [
    { value: 'FangSong', label: '方正仿宋' },
    { value: 'KaiTi', label: '楷体' },
    { value: 'SimSun', label: '宋体' },
    { value: 'SimHei', label: '黑体' },
    { value: 'Microsoft YaHei', label: '微软雅黑' },
    { value: 'PingFang SC', label: '苹方' }
  ];

  const colorPresets = [
    '#000000', '#333333', '#666666', '#999999',
    '#FF0000', '#FF6B6B', '#4ECDC4', '#45B7D1',
    '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'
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
      <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto">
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

          {/* 加粗和颜色设置 */}
          <div className="space-y-2">
            <label className="text-xs font-medium">格式</label>
            <div className="flex items-center gap-2">
              {/* 加粗按钮 */}
              <Button
                variant={settings.fontWeight ? "default" : "outline"}
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => updateSetting('fontWeight', !settings.fontWeight)}
              >
                <Bold className="w-3 h-3" />
              </Button>

              {/* 颜色选择 */}
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                style={{ color: settings.textColor }}
                onClick={() => setColorPickerOpen(!colorPickerOpen)}
              >
                A
              </Button>

              {/* 颜色调色板按钮 */}
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setColorPickerOpen(!colorPickerOpen)}
              >
                <Palette className="w-3 h-3" />
              </Button>
            </div>

            {/* 颜色选择器 */}
            {colorPickerOpen && (
              <div className="p-2 border rounded-lg bg-white shadow-lg z-50">
                <div className="grid grid-cols-4 gap-1 mb-2">
                  {colorPresets.map((color) => (
                    <button
                      key={color}
                      className="w-6 h-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      onClick={() => {
                        updateSetting('textColor', color);
                        setColorPickerOpen(false);
                      }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={settings.textColor}
                  onChange={(e) => updateSetting('textColor', e.target.value)}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
            )}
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