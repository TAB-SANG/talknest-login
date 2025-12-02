import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { X, RefreshCw, Code, Eye, Download, FileText, ChevronDown, ChevronRight } from 'lucide-react';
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
  const { settings, updateSettings, saveSettings } = useSettings();
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
  const [localPrompts, setLocalPrompts] = useState({
    writing: '',
    summary: '',
    outline: '',
    tags: '',
    polish: ''
  });
  const [saveTimeoutId, setSaveTimeoutId] = useState<NodeJS.Timeout | null>(null);

  // 同步设置到本地状态
  useEffect(() => {
    if (settings?.systemPrompts) {
      setLocalPrompts(settings.systemPrompts);
    }
  }, [settings]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (saveTimeoutId) {
        clearTimeout(saveTimeoutId);
      }
    };
  }, [saveTimeoutId]);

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
        'xigang': '卷岗',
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

  // 自动保存提示词（带防抖）
  const handlePromptChange = (key: keyof typeof localPrompts, value: string) => {
    setLocalPrompts(prev => ({
      ...prev,
      [key]: value
    }));

    // 清除之前的定时器
    if (saveTimeoutId) {
      clearTimeout(saveTimeoutId);
    }

    // 设置新的定时器，1秒后自动保存
    const timeoutId = setTimeout(async () => {
      try {
        await updateSettings({
          ...settings,
          systemPrompts: {
            ...localPrompts,
            [key]: value
          }
        });
        await saveSettings();
        toast.success('提示词已自动保存', { duration: 1500 });
      } catch (error) {
        console.error('自动保存失败:', error);
        toast.error('自动保存失败');
      }
    }, 1000);

    setSaveTimeoutId(timeoutId);
  };

  // 重置为默认值
  const handleReset = async (key: keyof typeof localPrompts) => {
    const defaultValue = DEFAULT_SYSTEM_PROMPTS[key];
    setLocalPrompts(prev => ({
      ...prev,
      [key]: defaultValue
    }));

    // 立即保存重置后的值
    try {
      await updateSettings({
        ...settings,
        systemPrompts: {
          ...localPrompts,
          [key]: defaultValue
        }
      });
      await saveSettings();
      toast.success('已重置为默认值', { duration: 1500 });
    } catch (error) {
      console.error('重置失败:', error);
      toast.error('重置失败');
    }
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
        <DialogHeader className="pb-3">
          <DialogTitle className="flex items-center justify-between pr-6">
            <div className="flex items-center gap-2">
              <Code className="w-5 h-5 text-primary" />
              <span className="text-lg font-semibold">开发者调试面板</span>
            </div>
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
            <div className="space-y-6 pr-2 pb-4">
              <div className="flex items-center justify-between mb-4 p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  编辑后会自动保存，每个用户的提示词配置独立存储
                </p>
              </div>
              
              {promptConfigs.map((config) => (
                <Card key={config.key} className="border-border/40">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-base">
                          {config.label}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {config.description}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReset(config.key)}
                        className="text-xs gap-1.5 hover:bg-muted"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        重置
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      id={config.key}
                      value={localPrompts[config.key]}
                      onChange={(e) => handlePromptChange(config.key, e.target.value)}
                      placeholder={`输入${config.label}...`}
                      className="min-h-[140px] font-mono text-sm resize-none focus-visible:ring-1"
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

        </Tabs>
      </DialogContent>
    </Dialog>
  );
};