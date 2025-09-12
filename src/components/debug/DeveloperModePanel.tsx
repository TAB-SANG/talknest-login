import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { Save, X, RefreshCw, Code, Eye, Copy, Download } from 'lucide-react';
import { DEFAULT_SYSTEM_PROMPTS } from '@/types/settings';
import { formatPrompt } from '@/utils/promptFormatter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DeveloperModePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ApiLog {
  id: string;
  timestamp: number;
  type: 'request' | 'response';
  url: string;
  data: any;
  formattedPrompt?: any;
}

export const DeveloperModePanel: React.FC<DeveloperModePanelProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const { settings, updateSettings, saveSettings, isSaving } = useSettings();
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<ApiLog | null>(null);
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

  // 监听API调用
  useEffect(() => {
    const handleApiCall = (event: any) => {
      const { type, url, data, formattedPrompt } = event.detail;
      const newLog: ApiLog = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        type,
        url,
        data,
        formattedPrompt
      };
      setApiLogs(prev => [newLog, ...prev.slice(0, 49)]); // 保留最近50条
    };

    window.addEventListener('api-debug-log', handleApiCall);
    return () => window.removeEventListener('api-debug-log', handleApiCall);
  }, []);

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

  // 复制内容到剪贴板
  const copyToClipboard = (content: string, label: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success(`${label}已复制到剪贴板`);
    });
  };

  // 导出调试日志
  const exportLogs = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      logs: apiLogs,
      settings: settings
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-debug-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 清空日志
  const clearLogs = () => {
    setApiLogs([]);
    setSelectedLog(null);
    toast.success('调试日志已清空');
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
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>开发者模式</span>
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

        <Tabs defaultValue="prompts" className="w-full h-[calc(90vh-100px)]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="prompts" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              前置提示词
            </TabsTrigger>
            <TabsTrigger value="debug" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              API调试 ({apiLogs.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prompts" className="h-full overflow-y-auto">
            <div className="space-y-6 pr-2">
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
                      className="text-xs gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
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
          </TabsContent>

          <TabsContent value="debug" className="h-full">
            <div className="grid grid-cols-2 gap-4 h-full">
              {/* 左侧：API调用日志列表 */}
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">API调用日志</CardTitle>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" onClick={exportLogs}>
                        <Download className="w-3 h-3" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={clearLogs}>
                        清空
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[calc(100%-60px)]">
                    {apiLogs.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        暂无API调用记录
                      </div>
                    ) : (
                      <div className="space-y-1 p-3">
                        {apiLogs.map((log) => (
                          <div
                            key={log.id}
                            onClick={() => setSelectedLog(log)}
                            className={`p-2 rounded cursor-pointer text-xs border ${
                              selectedLog?.id === log.id 
                                ? 'bg-primary/10 border-primary' 
                                : 'hover:bg-muted/50 border-transparent'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <Badge variant={log.type === 'request' ? 'default' : 'secondary'}>
                                {log.type === 'request' ? '请求' : '响应'}
                              </Badge>
                              <span className="text-muted-foreground">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className="font-mono truncate">
                              {log.url.split('/').pop()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* 右侧：详细信息 */}
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">调试详情</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {selectedLog ? (
                    <ScrollArea className="h-[calc(100%-60px)]">
                      <div className="p-3 space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-xs font-medium">请求URL</Label>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(selectedLog.url, 'URL')}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="bg-muted p-2 rounded text-xs font-mono">
                            {selectedLog.url}
                          </div>
                        </div>

                        {selectedLog.formattedPrompt && (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <Label className="text-xs font-medium">格式化提示词</Label>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(
                                  JSON.stringify(selectedLog.formattedPrompt, null, 2), 
                                  '格式化提示词'
                                )}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="bg-muted p-2 rounded text-xs font-mono">
                              <div className="mb-2">
                                <Badge variant="outline">系统消息</Badge>
                                <pre className="mt-1 whitespace-pre-wrap">
                                  {selectedLog.formattedPrompt.systemMessage}
                                </pre>
                              </div>
                              {selectedLog.formattedPrompt.contextSections.map((section: any, idx: number) => (
                                <div key={idx} className="mb-2">
                                  <Badge variant="secondary">{section.label}</Badge>
                                  <pre className="mt-1 whitespace-pre-wrap text-muted-foreground">
                                    {section.content}
                                  </pre>
                                </div>
                              ))}
                              <div>
                                <Badge variant="default">用户消息</Badge>
                                <pre className="mt-1 whitespace-pre-wrap">
                                  {selectedLog.formattedPrompt.userMessage}
                                </pre>
                              </div>
                            </div>
                          </div>
                        )}

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-xs font-medium">请求数据</Label>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(
                                JSON.stringify(selectedLog.data, null, 2), 
                                '请求数据'
                              )}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="bg-muted p-2 rounded text-xs font-mono">
                            <pre className="whitespace-pre-wrap">
                              {JSON.stringify(selectedLog.data, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                      选择一个API调用查看详情
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};