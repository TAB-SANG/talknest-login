import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

interface BackgroundSettings {
  darkMode: boolean; // true for dark mode, false for light mode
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
      darkMode: false,
      theme: '海蓝灰',
      lineStyle: '无'
    };
  });

  const updateSetting = (key: keyof BackgroundSettings, value: string | boolean) => {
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
    { name: '海蓝灰', bgColor: '#B0BEC5', textColor: '#37474F' },
    { name: '护眼绿', bgColor: '#C5E1A5', textColor: '#2E7D32' },
    { name: '古典黄', bgColor: '#F0E68C', textColor: '#8B4513' },
    { name: '静逸蓝', bgColor: '#BBDEFB', textColor: '#1565C0' },
    { name: '浪漫粉', bgColor: '#F8BBD9', textColor: '#C2185B' },
    { name: '免费大气', bgColor: '#FFCCCB', textColor: '#B71C1C' },
    { name: '白雪飞舞', bgColor: '#F5F5F5', textColor: '#424242' },
    { name: '绿水青山', bgColor: '#C8E6C9', textColor: '#2E7D32' }
  ];

  if (!open) return null;

  return (
    <div 
      className="fixed top-12 left-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-4"
      style={{ backgroundColor: 'white' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-medium">背景</div>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-6 w-6 p-0"
          onClick={() => onOpenChange(false)}
        >
          ×
        </Button>
      </div>
      
      {/* 深色模式 */}
      <div className="space-y-3">
        <div className="text-xs text-gray-600">深色模式</div>
        <div className="flex items-center justify-between">
          <span className="text-xs">夜间护眼</span>
          <Switch
            checked={settings.darkMode}
            onCheckedChange={(checked) => updateSetting('darkMode', checked)}
          />
        </div>
      </div>

      <Separator className="my-4" />

      {/* 主题色彩 */}
      <div className="space-y-3">
        <div className="text-xs text-gray-600">主题色彩</div>
        
        {/* 主题色板 */}
        <div className="grid grid-cols-4 gap-2">
          {themeColors.map((theme, index) => (
            <button
              key={index}
              onClick={() => updateSetting('theme', theme.name)}
              className={`w-16 h-8 rounded border-2 flex items-center justify-center text-xs ${
                settings.theme === theme.name ? 'border-blue-500' : 'border-gray-200'
              }`}
              style={{ backgroundColor: theme.bgColor, color: theme.textColor }}
              title={theme.name}
            >
              {theme.name === '海蓝灰' ? '海' :
               theme.name === '护眼绿' ? '护' : 
               theme.name === '古典黄' ? '古' :
               theme.name === '静逸蓝' ? '静' :
               theme.name === '浪漫粉' ? '浪' :
               theme.name === '免费大气' ? '免' :
               theme.name === '白雪飞舞' ? '白' :
               theme.name === '绿水青山' ? '绿' : theme.name.charAt(0)}
            </button>
          ))}
        </div>
        
        {/* 主题名称 */}
        <div className="grid grid-cols-4 gap-2 text-xs text-center text-gray-600">
          <div>海蓝灰</div>
          <div>护眼绿</div>
          <div>古典黄</div>
          <div>静逸蓝</div>
        </div>
        <div className="grid grid-cols-4 gap-2 text-xs text-center text-gray-600">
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
        <div className="flex gap-3">
          <button
            onClick={() => updateSetting('lineStyle', '无')}
            className={`flex flex-col items-center gap-1 p-2 rounded border flex-1 ${
              settings.lineStyle === '无' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
            }`}
          >
            <div className="w-8 h-6 bg-white border rounded"></div>
            <span className="text-xs">无</span>
          </button>
          <button
            onClick={() => updateSetting('lineStyle', '实线')}
            className={`flex flex-col items-center gap-1 p-2 rounded border flex-1 ${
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
            className={`flex flex-col items-center gap-1 p-2 rounded border flex-1 ${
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
    </div>
  );
};

export default BackgroundSettingsDialog;