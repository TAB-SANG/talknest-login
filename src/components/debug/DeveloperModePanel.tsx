import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { Save, X, RefreshCw, Code, Eye, Download, ChevronDown, ChevronRight, FileText } from 'lucide-react';
import { DEFAULT_SYSTEM_PROMPTS } from '@/types/settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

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
  aiFunction?: string;
  aiType?: string; // 小说、大纲、细纲、章纲、素材、摘要、仿写
  fullContent?: string; // 发送给AI的完整文本
}

export const DeveloperModePanel: React.FC<DeveloperModePanelProps> = ({ 
  isOpen, 
  onClose 
}) => {
  const { settings, updateSettings, saveSettings, isSaving } = useSettings();
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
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
      const { type, url, data, formattedPrompt, fullContent } = event.detail;
      
      // 只记录request类型的调用
      if (type !== 'request') return;
      
      // 提取AI函数名称
      const aiFunction = url.split('/').pop()?.replace('_ai', '') || '';
      
      // 映射AI函数到中文类型
      const aiTypeMap: Record<string, string> = {
        'xiaoshuochuangzuo': '小说',
        'dagang': '大纲',
        'xigang': '细纲',
        'zhanggang': '章纲',
        'sucai': '素材',
        'zhaiyao': '摘要',
        'fangxie': '仿写',
        'runse': '润色',
        'jiaodui': '校对'
      };
      
      const aiType = aiTypeMap[aiFunction] || aiFunction;
      
      // 直接使用传递的 fullContent，如果不存在则 fallback 重新构建
      let finalContent = fullContent;
      
      if (!finalContent) {
        // Fallback: 从其他字段重新构建
        if (formattedPrompt) {
          finalContent = '';
          if (formattedPrompt.systemMessage) {
            finalContent += '=== 系统提示词 ===\n' + formattedPrompt.systemMessage + '\n\n';
          }
          if (formattedPrompt.contextSections?.length > 0) {
            finalContent += '=== 上下文信息 ===\n';
            formattedPrompt.contextSections.forEach((section: any) => {
              finalContent += `\n【${section.label}】\n${section.content}\n`;
            });
            finalContent += '\n';
          }
          if (formattedPrompt.userMessage) {
            finalContent += '=== 用户输入 ===\n' + formattedPrompt.userMessage;
          }
        } else {
          finalContent = data.prompt || data.content || JSON.stringify(data, null, 2);
        }
      }
      
      const newLog: ApiLog = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        type,
        url,
        data,
        formattedPrompt,
        aiFunction,
        aiType,
        fullContent: finalContent
      };
      setApiLogs(prev => [newLog, ...prev.slice(0, 99)]); // 保留最近100条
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

  // 切换日志展开状态
  const toggleLogExpand = (logId: string) => {
    setExpandedLogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(logId)) {
        newSet.delete(logId);
      } else {
        newSet.add(logId);
      }
      return newSet;
    });
  };

  // 复制内容到剪贴板
  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success('内容已复制到剪贴板');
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
    setExpandedLogs(new Set());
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

        <Tabs defaultValue="ai-logs" className="w-full h-[calc(90vh-100px)]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="ai-logs" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              AI调用日志 ({apiLogs.length})
            </TabsTrigger>
            <TabsTrigger value="prompts" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              前置提示词
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ai-logs" className="h-full">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">AI调用日志 ({apiLogs.length})</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={exportLogs}>
                      <Download className="w-4 h-4 mr-1" />
                      导出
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
                    <div className="text-center py-12 text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                      <p className="text-sm">暂无AI调用记录</p>
                      <p className="text-xs mt-1">使用AI功能时会在这里记录调用详情</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {apiLogs.map((log) => {
                        const isExpanded = expandedLogs.has(log.id);
                        const getFirstLine = (content: string) => {
                          const firstLine = content.split('\n')[0];
                          return firstLine.length > 80 ? firstLine.slice(0, 80) + '...' : firstLine;
                        };
                        
                        return (
                          <Collapsible
                            key={log.id}
                            open={isExpanded}
                            onOpenChange={() => toggleLogExpand(log.id)}
                          >
                            <div className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                              <CollapsibleTrigger className="w-full p-3">
                                <div className="flex items-start gap-3 text-left">
                                  <FileText className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    {/* 文件名行 */}
                                    <div className="flex items-center gap-2 mb-1">
                                      <Badge variant="default" className="text-xs">
                                        {log.aiType || log.aiFunction}
                                      </Badge>
                                      <span className="text-xs text-muted-foreground">
                                        {new Date(log.timestamp).toLocaleString('zh-CN', {
                                          month: '2-digit',
                                          day: '2-digit',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                          second: '2-digit'
                                        })}
                                      </span>
                                    </div>
                                    {/* 内容第一行（仅未展开时显示） */}
                                    {!isExpanded && (
                                      <div className="text-xs text-muted-foreground truncate">
                                        {getFirstLine(log.fullContent || '')}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-shrink-0">
                                    {isExpanded ? (
                                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                    )}
                                  </div>
                                </div>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <div className="px-3 pb-3 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <Label className="text-xs font-medium text-muted-foreground">
                                      完整内容
                                    </Label>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        copyToClipboard(log.fullContent || '');
                                      }}
                                      className="h-7"
                                    >
                                      <FileText className="w-3 h-3 mr-1" />
                                      复制
                                    </Button>
                                  </div>
                                  <div className="bg-muted/50 rounded-md p-3 max-h-96 overflow-y-auto">
                                    <pre className="text-xs whitespace-pre-wrap font-mono leading-relaxed">
                                      {log.fullContent || '无内容'}
                                    </pre>
                                  </div>
                                </div>
                              </CollapsibleContent>
                            </div>
                          </Collapsible>
                        );
                      })}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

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

        </Tabs>
      </DialogContent>
    </Dialog>
  );
};