import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { Save, X } from 'lucide-react';
import { DEFAULT_SYSTEM_PROMPTS } from '@/types/settings';

interface DeveloperModePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeveloperModePanel: React.FC<DeveloperModePanelProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const { settings, updateSettings, saveSettings, isSaving } = useSettings();
  const [localPrompts, setLocalPrompts] = useState({
    writing: '',
    summary: '',
    outline: '',
    tags: '',
    polish: ''
  });

  // 同步设置到本地状态
  useEffect(() => {
    if (settings?.systemPrompts) {
      setLocalPrompts(settings.systemPrompts);
    }
  }, [settings]);

  // 处理前置提示词更改
  const handlePromptChange = (type: keyof typeof localPrompts, value: string) => {
    setLocalPrompts(prev => ({
      ...prev,
      [type]: value
    }));
  };

  // 重置为默认值
  const handleReset = (type: keyof typeof localPrompts) => {
    setLocalPrompts(prev => ({
      ...prev,
      [type]: DEFAULT_SYSTEM_PROMPTS[type]
    }));
  };

  // 保存所有前置提示词
  const handleSave = async () => {
    try {
      await updateSettings({
        systemPrompts: localPrompts
      });
      await saveSettings();
      toast.success('前置提示词已保存');
    } catch (error) {
      console.error('保存失败:', error);
      toast.error('保存失败');
    }
  };

  const promptConfigs = [
    { key: 'writing' as const, label: '写作前置提示词', description: '用于AI写作生成的前置提示词' },
    { key: 'summary' as const, label: '摘要前置提示词', description: '用于AI摘要生成的前置提示词' },
    { key: 'outline' as const, label: '大纲前置提示词', description: '用于AI大纲生成的前置提示词' },
    { key: 'tags' as const, label: '标签前置提示词', description: '用于AI标签生成的前置提示词' },
    { key: 'polish' as const, label: '润色前置提示词', description: '用于AI润色的前置提示词' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>开发者模式 - 前置提示词编辑</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {promptConfigs.map((config) => (
            <div key={config.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor={config.key} className="text-sm font-medium">
                    {config.label}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {config.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleReset(config.key)}
                  className="text-xs"
                >
                  重置默认
                </Button>
              </div>
              <Textarea
                id={config.key}
                value={localPrompts[config.key]}
                onChange={(e) => handlePromptChange(config.key, e.target.value)}
                placeholder={`输入${config.label}...`}
                className="min-h-[120px] font-mono text-sm"
              />
            </div>
          ))}

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? '保存中...' : '保存'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};