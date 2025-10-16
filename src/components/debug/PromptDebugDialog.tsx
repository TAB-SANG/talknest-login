import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Copy,
  Download,
  Eye,
  Code,
  Settings,
  AlertTriangle,
  CheckCircle,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { DebugInfo } from '@/types/settings';
import { PromptFormatter } from '@/utils/promptFormatter';

interface PromptDebugDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  debugInfo: DebugInfo | null;
  onResend?: () => void;
}

export function PromptDebugDialog({
  open,
  onOpenChange,
  debugInfo,
  onResend
}: PromptDebugDialogProps) {
  const [activeTab, setActiveTab] = useState('formatted');

  if (!debugInfo) return null;

  const { formattedPrompt, tokenEstimate, timestamp, aiFunction } = debugInfo;
  const validation = PromptFormatter.validatePrompt(formattedPrompt);
  const apiMessages = PromptFormatter.toApiMessages(formattedPrompt);
  const debugText = PromptFormatter.toDebugText(formattedPrompt);

  const handleCopy = (content: string, label: string) => {
    navigator.clipboard.writeText(content);
    toast.success(`${label}已复制到剪贴板`);
  };

  const handleExport = () => {
    const exportData = PromptFormatter.exportDebugInfo(debugInfo);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-debug-${aiFunction}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('调试信息已导出');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            AI提示词调试器
          </DialogTitle>
          <DialogDescription>
            查看格式化后的提示词内容和调试信息
          </DialogDescription>
        </DialogHeader>

        {/* 顶部信息栏 */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="flex items-center gap-1">
              <Settings className="h-3 w-3" />
              {aiFunction}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              ~{tokenEstimate} tokens
            </Badge>
            <span className="text-sm text-muted-foreground">
              {new Date(timestamp).toLocaleString()}
            </span>
          </div>
          
          {/* 验证状态 */}
          <div className="flex items-center gap-2">
            {validation.isValid ? (
              <Badge variant="default" className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                格式正确
              </Badge>
            ) : (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                {validation.errors.length} 个问题
              </Badge>
            )}
          </div>
        </div>

        {/* 错误提示 */}
        {!validation.isValid && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                格式验证问题
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1">
                {validation.errors.map((error, index) => (
                  <li key={index} className="text-sm text-destructive">
                    {error}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* 主要内容区域 */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="formatted" className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                格式化视图
              </TabsTrigger>
              <TabsTrigger value="api" className="flex items-center gap-1">
                <Code className="h-3 w-3" />
                API消息格式
              </TabsTrigger>
              <TabsTrigger value="raw" className="flex items-center gap-1">
                <Settings className="h-3 w-3" />
                原始调试信息
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden mt-4">
              {/* 格式化视图 */}
              <TabsContent value="formatted" className="h-full overflow-hidden">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    {/* 系统消息 */}
                    {formattedPrompt.systemMessage && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center justify-between">
                            🤖 系统消息
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopy(formattedPrompt.systemMessage, '系统消息')}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <pre className="whitespace-pre-wrap text-sm bg-muted p-3 rounded">
                            {formattedPrompt.systemMessage}
                          </pre>
                        </CardContent>
                      </Card>
                    )}

                    {/* 上下文部分 */}
                    {formattedPrompt.contextSections.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">📚 上下文环境</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {formattedPrompt.contextSections.map((section, index) => (
                            <div key={index} className="border rounded p-3">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">【{section.label}】</Badge>
                                  <Badge variant="secondary">
                                    优先级: {section.priority}
                                  </Badge>
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCopy(section.content, section.label)}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                              <pre className="whitespace-pre-wrap text-sm bg-muted p-2 rounded max-h-32 overflow-y-auto">
                                {section.content}
                              </pre>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}

                    {/* 用户消息 */}
                    {formattedPrompt.userMessage && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center justify-between">
                            👤 用户要求 ⭐ 最高优先级
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopy(formattedPrompt.userMessage, '用户要求')}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <pre className="whitespace-pre-wrap text-sm bg-muted p-3 rounded">
                            {formattedPrompt.userMessage}
                          </pre>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* API消息格式 */}
              <TabsContent value="api" className="h-full overflow-hidden">
                <ScrollArea className="h-full">
                  <div className="space-y-4">
                    {apiMessages.map((message, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center justify-between">
                            {message.role === 'system' ? '🤖 System' : '👤 User'}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopy(message.content, `${message.role} message`)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <pre className="whitespace-pre-wrap text-sm bg-muted p-3 rounded">
                            {message.content}
                          </pre>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* 原始调试信息 */}
              <TabsContent value="raw" className="h-full overflow-hidden">
                <ScrollArea className="h-full">
                  <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded">
                    {debugText}
                  </pre>
                </ScrollArea>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* 底部操作栏 */}
        <Separator />
        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy(debugText, '完整调试信息')}
            >
              <Copy className="h-3 w-3 mr-1" />
              复制全部
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
            >
              <Download className="h-3 w-3 mr-1" />
              导出JSON
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            {onResend && (
              <Button
                variant="default"
                size="sm"
                onClick={onResend}
              >
                重新发送
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              关闭
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}