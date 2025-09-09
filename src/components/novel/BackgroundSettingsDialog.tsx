import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface BackgroundSettings {
  mode: string; // '浅色模式'
  theme: string; // '护眼绿', '古典黄', etc.
  lineStyle: string; // '无', '实线', '虚线'
}

interface BackgroundSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSettingsChange: (settings: BackgroundSettings) => void;
}

const BackgroundSettingsDialog: React.FC<BackgroundSettingsDialogProps> = ({
  open,
  onOpenChange,
  onSettingsChange
}) => {
  const [settings, setSettings] = useState<BackgroundSettings>(() => {
    const saved = localStorage.getItem('backgroundSettings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // If parsing fails, use defaults
      }
    }
    return {
      mode: '浅色模式',
      theme: '护眼绿',
      lineStyle: '无'
    };
  });

  const updateSetting = (key: keyof BackgroundSettings, value: string) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('backgroundSettings', JSON.stringify(newSettings));
    onSettingsChange(newSettings);
  };

  useEffect(() => {
    onSettingsChange(settings);
  }, []);

  // 预设主题颜色
  const themeColors = [
    { name: '护眼绿', bgColor: '#C5E1A5', textColor: '#2E7D32' },
    { name: '古典黄', bgColor: '#F0E68C', textColor: '#8B4513' },
    { name: '静逸蓝', bgColor: '#BBDEFB', textColor: '#1565C0' },
    { name: '浪漫粉', bgColor: '#F8BBD9', textColor: '#C2185B' },
    { name: '免费大气', bgColor: '#FFCCCB', textColor: '#B71C1C' },
    { name: '白雪飞舞', bgColor: '#F5F5F5', textColor: '#424242' },
    { name: '绿水青山', bgColor: '#C8E6C9', textColor: '#2E7D32' }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-80 p-4">
        <DialogTitle className="text-sm font-medium mb-3">背景</DialogTitle>
        
        {/* 浅色模式 */}
        <div className="space-y-3">
          <div className="text-xs text-gray-600">浅色模式</div>
          <div className="flex items-center">
            <span className="text-xs mr-2">浅色反映</span>
            <div className="flex-1 h-6 bg-gray-200 rounded flex items-center px-2">
              <div className="w-4 h-4 bg-white rounded-full shadow border"></div>
            </div>
          </div>
        </div>

        <Separator className="my-4" />

        {/* 自定义 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs">自定义</span>
            <Button variant="ghost" size="sm" className="text-xs h-6 px-2">+ 自定义</Button>
          </div>
          
          {/* 主题色板 */}
          <div className="grid grid-cols-4 gap-2">
            {themeColors.map((theme, index) => (
              <button
                key={theme.name}
                onClick={() => updateSetting('theme', theme.name)}
                className={`w-12 h-8 rounded border-2 flex items-center justify-center text-xs ${
                  settings.theme === theme.name ? 'border-blue-500' : 'border-gray-200'
                }`}
                style={{ backgroundColor: theme.bgColor, color: theme.textColor }}
                title={theme.name}
              >
                {theme.name.charAt(0)}
              </button>
            ))}
          </div>
          
          {/* 主题名称 */}
          <div className="grid grid-cols-4 gap-2 text-xs text-center">
            <div>护眼绿</div>
            <div>护眼绿</div>
            <div>古典黄</div>
            <div>静逸蓝</div>
          </div>
          <div className="grid grid-cols-4 gap-2 text-xs text-center">
            <div>浪漫粉</div>
            <div>免费大气</div>
            <div>白雪飞舞</div>
            <div>绿水青山</div>
          </div>
        </div>

        <Separator className="my-4" />

        {/* 网格线 */}
        <div className="space-y-3">
          <div className="text-xs text-gray-600">网格线</div>
          <div className="flex gap-4">
            <button
              onClick={() => updateSetting('lineStyle', '无')}
              className={`flex flex-col items-center gap-1 p-2 rounded border ${
                settings.lineStyle === '无' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <div className="w-8 h-6 bg-white border rounded"></div>
              <span className="text-xs">无</span>
            </button>
            <button
              onClick={() => updateSetting('lineStyle', '实线')}
              className={`flex flex-col items-center gap-1 p-2 rounded border ${
                settings.lineStyle === '实线' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <div className="w-8 h-6 bg-white border rounded flex flex-col justify-between p-1">
                <div className="w-full h-px bg-gray-300"></div>
                <div className="w-full h-px bg-gray-300"></div>
                <div className="w-full h-px bg-gray-300"></div>
              </div>
              <span className="text-xs">实线</span>
            </button>
            <button
              onClick={() => updateSetting('lineStyle', '虚线')}
              className={`flex flex-col items-center gap-1 p-2 rounded border ${
                settings.lineStyle === '虚线' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <div className="w-8 h-6 bg-white border rounded flex flex-col justify-between p-1">
                <div className="w-full h-px border-t border-dashed border-gray-300"></div>
                <div className="w-full h-px border-t border-dashed border-gray-300"></div>
                <div className="w-full h-px border-t border-dashed border-gray-300"></div>
              </div>
              <span className="text-xs">虚线</span>
            </button>
          </div>
        </div>

        {/* 关闭按钮 */}
        <div className="flex justify-end mt-4">
          <Button size="sm" onClick={() => onOpenChange(false)}>
            关闭
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BackgroundSettingsDialog;