import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Bot, 
  User, 
  Brain, 
  Loader2, 
  Send, 
  Trash2,
  Copy,
  X,
  Settings,
  FileText,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { toast } from 'sonner';
import UniversalContextSelector from '@/components/common/UniversalContextSelector';

// 定义本地的ContextType以匹配UniversalContextSelector的要求
type LocalContextType = 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';

// 对话历史类型
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  selectedContexts?: ContextItem[];
}

// 上下文类型
interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

interface AiWritingDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  novelId: string;
  defaultFullscreen?: boolean;
}

// 获取存储键
const getChatHistoryKey = (novelId: string) => `ai-chat-history-${novelId}`;

export const AiWritingDialog: React.FC<AiWritingDialogProps> = ({
  isOpen,
  onOpenChange,
  novelId,
  defaultFullscreen = false
}) => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(defaultFullscreen);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 可用的上下文类型
  const availableContextTypes: LocalContextType[] = [
    'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation'
  ];

  // 加载聊天历史
  useEffect(() => {
    if (isOpen && novelId) {
      const savedHistory = localStorage.getItem(getChatHistoryKey(novelId));
      if (savedHistory) {
        try {
          const parsed = JSON.parse(savedHistory);
          setChatHistory(parsed.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          })));
        } catch (error) {
          console.error('加载聊天历史失败:', error);
        }
      }
    }
  }, [isOpen, novelId]);

  // 保存聊天历史
  const saveChatHistory = (history: ChatMessage[]) => {
    // 最多保存50条对话
    const limitedHistory = history.slice(-50);
    localStorage.setItem(getChatHistoryKey(novelId), JSON.stringify(limitedHistory));
    setChatHistory(limitedHistory);
  };

  // 滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // 自动聚焦输入框
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // 获取系统提示词
  const getSystemPrompt = () => {
    return settings?.writingPrompt || '你是一个专业的小说写作助手，请根据用户的要求和提供的上下文内容，帮助用户进行创作。';
  };

  // 构建上下文内容
  const buildContextContent = () => {
    if (selectedContexts.length === 0) return '';
    
    return selectedContexts.map(ctx => 
      `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
    ).join('\n');
  };

  // 发送消息
  const handleSendMessage = async () => {
    if (!prompt.trim()) {
      toast.warning('请输入您的写作要求');
      return;
    }

    // 检查token限制
    if (isLimitExceeded) {
      toast.error('您的Token使用配额已耗尽，无法进行AI写作', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    if (checkLimit(2000)) {
      toast.error('您的Token配额即将耗尽，无法进行AI写作操作', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    setIsGenerating(true);

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date(),
      selectedContexts: selectedContexts
    };

    const newHistory = [...chatHistory, userMessage];
    setChatHistory(newHistory);
    setPrompt('');

    try {
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/xiaoshuochuangzuo_ai`;

      // 构建上下文内容
      const contextContent = buildContextContent();

      // 获取认证令牌
      let authToken = null;
      
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }

      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      if (authToken) {
        headers.append('Authorization', `Bearer ${authToken}`);
      }

      // 发送请求到边缘函数
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt: userMessage.content,
          userId: user?.id,
          systemPrompt: getSystemPrompt(),
          contextType: 'writing',
          contextContent: contextContent,
          chatHistory: newHistory.slice(-10)
        })
      });
      
      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
        }
        
        let errorMessage = 'AI写作失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        
        if (response.status === 401 || response.status === 403) {
          errorMessage = "认证失败，请重新登录";
        } else if (response.status === 404) {
          errorMessage = "边缘函数未找到，请确认服务已部署";
        } else if (response.status === 500) {
          errorMessage = `服务器错误: ${errorMessage}`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content || '抱歉，生成内容为空',
        timestamp: new Date()
      };

      const finalHistory = [...newHistory, assistantMessage];
      saveChatHistory(finalHistory);
      
      if (data.content) {
        toast.success('AI写作完成');
        
        // 触发token使用量更新
        const event = new CustomEvent('ai-operation-complete');
        window.dispatchEvent(event);
      } else {
        toast.warning('AI写作完成，但内容为空');
      }
    } catch (error) {
      console.error('AI写作失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`AI写作失败: ${errorMessage}`);
      
      // 移除用户消息
      setChatHistory(chatHistory);
    } finally {
      setIsGenerating(false);
      // 重新聚焦输入框
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  };

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // 清空聊天历史
  const handleClearHistory = () => {
    if (confirm('确定要清空所有聊天记录吗？')) {
      setChatHistory([]);
      localStorage.removeItem(getChatHistoryKey(novelId));
      toast.success('聊天记录已清空');
    }
  };

  // 复制内容
  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success('内容已复制到剪贴板');
    }).catch(() => {
      toast.error('复制失败');
    });
  };

  // 格式化时间
  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return '刚刚';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}小时前`;
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  // 重置状态
  const handleClose = () => {
    setPrompt('');
    setSelectedContexts([]);
    setShowSettings(false);
    setIsFullscreen(defaultFullscreen);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`${isFullscreen ? 'fixed inset-0 w-screen h-screen max-w-none max-h-none m-0 rounded-none transform-none' : 'max-w-6xl max-h-[90vh]'} flex flex-col p-0 ${isFullscreen ? 'bg-background' : 'bg-gradient-to-br from-background to-muted/20'}`}>
        {/* 顶部标题栏 */}
        <div className={`flex items-center justify-between p-4 border-b ${isFullscreen ? 'bg-background' : 'bg-background/80 backdrop-blur-sm'}`}>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">AI码字助手</h2>
                <p className="text-xs text-muted-foreground">智能创作，助力写作</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs font-mono">
              {totalTokens.toLocaleString()}/{tokenLimit.toLocaleString()} tokens
            </Badge>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="h-8 w-8 p-0"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              className="h-8 w-8 p-0"
            >
              <Settings className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="h-8 w-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* 左侧上下文设置面板 */}
          {showSettings && (
            <div className="w-80 border-r bg-muted/30 p-4 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-4 h-4" />
                  <h3 className="font-medium">上下文设置</h3>
                </div>
                
                <UniversalContextSelector
                  onContextChange={setSelectedContexts}
                  selectedContexts={selectedContexts}
                  availableTypes={availableContextTypes}
                  libraryType="material"
                />
                
                <Separator />
                
                <div className="space-y-2">
                  <p className="text-sm font-medium">快捷操作</p>
                  {chatHistory.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearHistory}
                      disabled={isGenerating}
                      className="w-full"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      清空对话历史
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 主要聊天区域 */}
          <div className="flex-1 flex flex-col">
            {/* 聊天历史区域 */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              {chatHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-600/10 flex items-center justify-center mb-4">
                    <Bot className="w-8 h-8 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">开始您的AI写作之旅</h3>
                  <p className="text-muted-foreground mb-4">输入您的写作要求，我将为您提供专业的创作帮助</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge variant="outline">情节构思</Badge>
                    <Badge variant="outline">人物描写</Badge>
                    <Badge variant="outline">对话创作</Badge>
                    <Badge variant="outline">场景描述</Badge>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 max-w-4xl mx-auto">
                  {chatHistory.map((message, index) => (
                    <div key={message.id} className={`flex gap-4 ${message.role === 'assistant' ? 'flex-row' : 'flex-row-reverse'}`}>
                      {/* 头像 */}
                      <div className="flex-shrink-0">
                        {message.role === 'user' ? (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <Bot className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>
                      
                      {/* 消息内容 */}
                      <div className={`flex-1 max-w-3xl ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium">
                            {message.role === 'user' ? '您' : 'AI助手'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(message.timestamp)}
                          </span>
                          {message.selectedContexts && message.selectedContexts.length > 0 && (
                            <Badge variant="outline" className="text-xs">
                              {message.selectedContexts.length} 个上下文
                            </Badge>
                          )}
                        </div>
                        
                        <div className={`relative rounded-2xl p-4 ${
                          message.role === 'user' 
                            ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white' 
                            : 'bg-muted/50 border'
                        } group`}>
                          <div className="whitespace-pre-wrap leading-relaxed">
                            {message.content}
                          </div>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 ${
                              message.role === 'user' ? 'text-white hover:bg-white/20' : 'hover:bg-muted'
                            }`}
                            onClick={() => handleCopyContent(message.content)}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                        
                        {message.selectedContexts && message.selectedContexts.length > 0 && (
                          <div className={`flex flex-wrap gap-1 mt-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {message.selectedContexts.map((ctx, ctxIndex) => (
                              <Badge key={ctxIndex} variant="secondary" className="text-xs">
                                {ctx.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {/* 生成中的提示 */}
                  {isGenerating && (
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium">AI助手</span>
                          <span className="text-xs text-muted-foreground">正在思考中...</span>
                        </div>
                        <div className="bg-muted/50 border rounded-2xl p-4">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">正在为您生成内容...</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* 底部输入区域 */}
            <div className="border-t bg-background/80 backdrop-blur-sm p-4">
              <div className="max-w-4xl mx-auto space-y-4">
                {/* 上下文选择的快速显示 */}
                {selectedContexts.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>已选择:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedContexts.map((ctx, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {ctx.name}
                        </Badge>
                      ))}
                    </div>
                    <span>({buildContextContent().length} 字符)</span>
                  </div>
                )}
                
                {/* 输入框 */}
                <div className="relative">
                  <Textarea
                    ref={textareaRef}
                    placeholder="输入您的写作要求，比如：帮我写一段对话，描述主角的心理活动... (Ctrl+Enter 发送)"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isGenerating}
                    className="min-h-[80px] pr-12 resize-none border-0 bg-muted/30 focus:bg-background transition-colors"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={isGenerating || !prompt.trim()}
                    size="sm"
                    className="absolute bottom-2 right-2 h-8 w-8 p-0 rounded-full"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>按 Ctrl+Enter 快速发送 | 按 ESC 关闭对话框</span>
                  <span>{prompt.length} 字符</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};