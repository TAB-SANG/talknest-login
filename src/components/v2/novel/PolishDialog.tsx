import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Send, Copy, Save, Clock, User, Bot, X, Maximize2, Minimize2, Sidebar } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import QuickActionPanel from '@/components/polish/QuickActionPanel';
import RequirementManager from '@/components/polish/RequirementManager';
import { usePolishRequirements } from '@/hooks/usePolishRequirements';

interface PolishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  originalContent: string;
  onSaveContent: (content: string) => void;
}

interface PolishMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isLoading?: boolean;
}

export const PolishDialog: React.FC<PolishDialogProps> = ({
  open,
  onOpenChange,
  originalContent,
  onSaveContent
}) => {
  const [messages, setMessages] = useState<PolishMessage[]>([]);
  const [polishRequirement, setPolishRequirement] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('prompt');
  const [showRequirementManager, setShowRequirementManager] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  
  const { user } = useAuth();
  const {
    requirements,
    addRequirement,
    removeRequirement,
    toggleRequirement,
    clearAllRequirements,
    buildCombinedPrompt,
    getRequirementStats
  } = usePolishRequirements();

  // 初始化时显示原文
  useEffect(() => {
    if (open && originalContent) {
      setMessages([{
        id: 'original',
        role: 'user',
        content: `原文：\n${originalContent}`,
        timestamp: new Date().toISOString()
      }]);
      setActiveTab('prompt');
    }
  }, [open, originalContent]);

  // 格式化时间
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // 润色处理
  const handlePolish = async () => {
    if (!polishRequirement.trim() && requirements.filter(req => req.isActive).length === 0) {
      toast.error('请输入润色要求或添加需求');
      return;
    }

    if (!user?.id) {
      toast.error('请先登录');
      return;
    }

    setIsProcessing(true);

    // 构建最终提示词
    const finalPrompt = buildCombinedPrompt(polishRequirement);
    
    // 添加用户消息
    const userMessage: PolishMessage = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: polishRequirement || '使用以上需求进行润色',
      timestamp: new Date().toISOString()
    };

    // 添加loading消息
    const loadingMessage: PolishMessage = {
      id: 'loading-' + Date.now(),
      role: 'assistant',
      content: '正在润色中...',
      timestamp: new Date().toISOString(),
      isLoading: true
    };

    setMessages(prev => [...prev, userMessage, loadingMessage]);
    setActiveTab('result');

    try {
      const { data, error } = await supabase.functions.invoke('runse_ai', {
        body: {
          content: originalContent,
          requirements: finalPrompt,
          userId: user.id
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      // 替换loading消息为实际结果
      const assistantMessage: PolishMessage = {
        id: 'assistant-' + Date.now(),
        role: 'assistant',
        content: data.polishedContent || '润色失败，请重试',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => prev.filter(msg => msg.id !== loadingMessage.id).concat(assistantMessage));
      
      if (data.polishedContent) {
        toast.success('润色完成');
        setPolishRequirement('');
      }

    } catch (error) {
      console.error('润色失败:', error);
      setMessages(prev => prev.filter(msg => msg.id !== loadingMessage.id));
      toast.error('润色失败: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  // 复制内容
  const copyToClipboard = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(messageId);
      toast.success('已复制到剪贴板');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast.error('复制失败');
    }
  };

  // 保存为章节内容
  const handleSaveContent = (content: string) => {
    onSaveContent(content);
    toast.success('内容已保存');
    onOpenChange(false);
  };

  // 快捷操作处理
  const handleQuickAction = (actionName: string, hiddenPrompt: string) => {
    setPolishRequirement(actionName);
    // 将隐藏的提示词添加到需求管理器
    addRequirement(hiddenPrompt);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isMaximized ? 'max-w-none w-screen h-screen m-0 rounded-none' : 'max-w-7xl h-[90vh]'} flex flex-col p-0`}>
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              AI 润色
            </div>
            <div className="flex items-center gap-2">
              {activeTab === 'result' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRequirementManager(!showRequirementManager)}
                  title={showRequirementManager ? '隐藏辅助工具' : '显示辅助工具'}
                >
                  <Sidebar className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMaximized(!isMaximized)}
                title={isMaximized ? '退出全屏' : '全屏显示'}
              >
                {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-1 min-h-0">
          {/* 主要内容区域 */}
          <div className="flex-1 flex flex-col">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <TabsList className="mx-6 mt-4 w-fit">
                <TabsTrigger value="prompt">润色设置</TabsTrigger>
                <TabsTrigger value="result">润色结果</TabsTrigger>
              </TabsList>

              <TabsContent value="prompt" className="flex-1 flex flex-col p-6 min-h-0">
                {/* 润色要求输入 - 固定区域 */}
                <div className="space-y-4 flex-shrink-0">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">润色要求</label>
                    <Textarea
                      placeholder="请输入润色要求，例如：提升文学性、去AI化、增强情感表达等..."
                      value={polishRequirement}
                      onChange={(e) => setPolishRequirement(e.target.value)}
                      rows={4}
                      className="resize-none"
                    />
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-2">
                    <Button
                      onClick={handlePolish}
                      disabled={isProcessing || (!polishRequirement.trim() && requirements.filter(req => req.isActive).length === 0)}
                      className="flex-1"
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      {isProcessing ? '润色中...' : '开始润色'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowRequirementManager(!showRequirementManager)}
                      className={showRequirementManager ? 'bg-purple-50 border-purple-200' : ''}
                    >
                      需求管理 ({getRequirementStats().active})
                    </Button>
                  </div>
                </div>

                {/* 原文预览 - 占满剩余空间 */}
                <div className="flex-1 min-h-0 flex flex-col">
                  <label className="text-sm font-medium mb-2 flex-shrink-0">原文内容</label>
                  <Card className="flex-1 min-h-0">
                    <CardContent className="p-4 h-full">
                      <ScrollArea className="h-full">
                        <div className="text-sm text-gray-700 whitespace-pre-wrap pr-4">
                          {originalContent || '暂无内容'}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="result" className="flex-1 min-h-0 flex">
                {/* 润色结果主区域 - 根据辅助工具显示状态调整宽度 */}
                <div className={`flex-1 flex flex-col p-6 ${
                  showRequirementManager && activeTab === 'result' ? 'pr-2' : ''
                }`}>
                  <ScrollArea className="h-full">
                    <div className="space-y-4 pr-4">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex gap-3 ${
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div className={`${
                            showRequirementManager && activeTab === 'result' 
                              ? 'max-w-[85%]' 
                              : 'max-w-[90%]'
                          } ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                            <div className={`rounded-lg p-4 ${
                              message.role === 'user'
                                ? 'bg-purple-600 text-white'
                                : message.isLoading
                                ? 'bg-gray-100 border border-gray-200 animate-pulse'
                                : 'bg-gray-100 border border-gray-200'
                            }`}>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2">
                                    {message.role === 'user' ? (
                                      <User className="h-4 w-4" />
                                    ) : (
                                      <Bot className="h-4 w-4" />
                                    )}
                                    <span className="text-xs opacity-70">
                                      {formatTime(message.timestamp)}
                                    </span>
                                  </div>
                                  <div className={`text-sm whitespace-pre-wrap break-words ${
                                    message.role === 'user' ? 'text-white' : 'text-gray-900'
                                  }`}>
                                    {message.content}
                                  </div>
                                </div>
                                {message.role === 'assistant' && !message.isLoading && (
                                  <div className="flex gap-1 ml-2 flex-shrink-0">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() => copyToClipboard(message.content, message.id)}
                                      title="复制内容"
                                    >
                                      <Copy className={`h-3 w-3 ${
                                        copiedId === message.id ? 'text-green-600' : 'text-gray-500'
                                      }`} />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() => handleSaveContent(message.content)}
                                      title="保存到本章"
                                    >
                                      <Save className="h-3 w-3 text-blue-600" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {/* 无内容时的提示 */}
                      {messages.length === 0 && (
                        <div className="text-center text-muted-foreground py-12">
                          <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>开始润色后，结果将在这里显示</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>

                {/* 润色结果页面的辅助工具侧边栏 */}
                {showRequirementManager && activeTab === 'result' && (
                  <div className="w-80 border-l bg-gray-50/50 flex flex-col">
                    <div className="p-4 border-b">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">辅助工具</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => setShowRequirementManager(false)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <ScrollArea className="flex-1">
                      <div className="p-4 space-y-4">
                        {/* 快捷操作面板 */}
                        <QuickActionPanel onSelectAction={handleQuickAction} />

                        <Separator />

                        {/* 需求管理器 */}
                        <RequirementManager
                          requirements={requirements}
                          onAddRequirement={addRequirement}
                          onRemoveRequirement={removeRequirement}
                          onToggleRequirement={toggleRequirement}
                          onClearAll={clearAllRequirements}
                          stats={getRequirementStats()}
                        />
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* 右侧边栏 - 仅在润色设置页面显示 */}
          {activeTab === 'prompt' && (
            <div className="w-80 border-l bg-gray-50/50 flex flex-col">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">辅助工具</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => setShowRequirementManager(!showRequirementManager)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {/* 快捷操作面板 */}
                  <QuickActionPanel onSelectAction={handleQuickAction} />

                  <Separator />

                  {/* 需求管理器 */}
                  {showRequirementManager && (
                    <RequirementManager
                      requirements={requirements}
                      onAddRequirement={addRequirement}
                      onRemoveRequirement={removeRequirement}
                      onToggleRequirement={toggleRequirement}
                      onClearAll={clearAllRequirements}
                      stats={getRequirementStats()}
                    />
                  )}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};