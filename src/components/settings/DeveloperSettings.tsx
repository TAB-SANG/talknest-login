import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, Code, Settings, AlertTriangle, Terminal } from 'lucide-react';
import { AISettings } from '@/types/settings';
import { DeveloperModePanel } from '@/components/debug/DeveloperModePanel';

interface DeveloperSettingsProps {
  settings: AISettings;
  updateField: (field: keyof AISettings, value: any) => void;
  resetToDefault: (setting: string) => void;
}

const DeveloperSettings = ({
  settings,
  updateField,
  resetToDefault
}: DeveloperSettingsProps) => {
  const [debugPanelOpen, setDebugPanelOpen] = useState(false);
  
  const handleSystemPromptChange = (aiType: keyof AISettings['systemPrompts'], value: string) => {
    updateField('systemPrompts', {
      ...settings.systemPrompts,
      [aiType]: value
    });
  };

  const resetSystemPrompt = (aiType: keyof AISettings['systemPrompts']) => {
    resetToDefault(`systemPrompts.${aiType}`);
  };

  return (
    <div className="space-y-6 mt-4">
      {/* 开发者模式开关 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            开发者模式设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>启用开发者模式</Label>
              <p className="text-sm text-muted-foreground">
                开启后可以自定义系统提示词和调试AI生成过程
              </p>
            </div>
            <Switch
              checked={settings.isDeveloperMode}
              onCheckedChange={(checked) => updateField('isDeveloperMode', checked)}
            />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>启用调试模式</Label>
              <p className="text-sm text-muted-foreground">
                在AI生成时显示调试按钮，查看格式化的提示词内容
              </p>
            </div>
            <Switch
              checked={settings.isDebugMode}
              onCheckedChange={(checked) => updateField('isDebugMode', checked)}
            />
          </div>

          {settings.isDebugMode && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label>AI 调用日志</Label>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setDebugPanelOpen(true)}
                >
                  <Terminal className="mr-2 h-4 w-4" />
                  打开 AI 调用日志面板
                </Button>
                <p className="text-xs text-muted-foreground">
                  查看所有 AI 调用的详细日志和提示词内容
                </p>
              </div>
            </>
          )}
          
          {!settings.isDeveloperMode && (
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                需要先启用开发者模式才能配置系统提示词
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 系统提示词配置 */}
      {settings.isDeveloperMode && (
        <div className="space-y-4">
          {/* 写作AI系统提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  写作AI系统提示词
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">writing</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => resetSystemPrompt('writing')}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={settings.systemPrompts.writing}
                onChange={(e) => handleSystemPromptChange('writing', e.target.value)}
                placeholder="输入写作AI的系统提示词..."
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground mt-2">
                系统提示词用于定义AI的基本行为和角色，优先级高于其他提示词
              </p>
            </CardContent>
          </Card>

          {/* 摘要AI系统提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  摘要AI系统提示词
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">summary</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => resetSystemPrompt('summary')}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={settings.systemPrompts.summary}
                onChange={(e) => handleSystemPromptChange('summary', e.target.value)}
                placeholder="输入摘要AI的系统提示词..."
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>

          {/* 大纲AI系统提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  大纲AI系统提示词
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">outline</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => resetSystemPrompt('outline')}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={settings.systemPrompts.outline}
                onChange={(e) => handleSystemPromptChange('outline', e.target.value)}
                placeholder="输入大纲AI的系统提示词..."
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>

          {/* 标签AI系统提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  标签AI系统提示词
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">tags</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => resetSystemPrompt('tags')}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={settings.systemPrompts.tags}
                onChange={(e) => handleSystemPromptChange('tags', e.target.value)}
                placeholder="输入标签AI的系统提示词..."
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>

          {/* 润色AI系统提示词 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4" />
                  润色AI系统提示词
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">polish</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => resetSystemPrompt('polish')}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={settings.systemPrompts.polish}
                onChange={(e) => handleSystemPromptChange('polish', e.target.value)}
                placeholder="输入润色AI的系统提示词..."
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>
        </div>
      )}

      <DeveloperModePanel 
        isOpen={debugPanelOpen} 
        onClose={() => setDebugPanelOpen(false)} 
      />
    </div>
  );
};

export default DeveloperSettings;