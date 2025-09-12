import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bot, 
  User, 
  Brain, 
  Loader2, 
  Send, 
  Plus,
  Trash2,
  FileText,
  ScrollText,
  Layers,
  Database,
  BookOpen,
  Copy
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { toast } from 'sonner';

// 对话历史类型
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  contextType?: string;
  prompt?: string;
}

// 上下文类型
interface ContextType {
  value: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

interface AiWritingDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  novelId: string;
  // 传入的各种内容
  outlineContent?: string;
  detailedOutlineContent?: string;
  chapterOutlineContent?: string;
  materialContent?: string;
  summaryContent?: string;
  imitationContent?: string;
}

// 默认上下文类型
const contextTypes: ContextType[] = [
  {
    value: 'outline',
    label: '大纲',
    icon: <FileText className="w-4 h-4" />,
    description: '使用小说总体大纲作为上下文'
  },
  {
    value: 'detailed-outline',
    label: '细纲',
    icon: <ScrollText className="w-4 h-4" />,
    description: '使用详细大纲作为上下文'
  },
  {
    value: 'chapter-outline',
    label: '章纲',
    icon: <Layers className="w-4 h-4" />,
    description: '使用章节大纲作为上下文'
  },
  {
    value: 'material',
    label: '素材',
    icon: <Database className="w-4 h-4" />,
    description: '使用写作素材作为上下文'
  },
  {
    value: 'summary',
    label: '摘要',
    icon: <BookOpen className="w-4 h-4" />,
    description: '使用小说摘要作为上下文'
  },
  {
    value: 'imitation',
    label: '仿写文件',
    icon: <Copy className="w-4 h-4" />,
    description: '使用仿写文件作为上下文'
  }
];

// 获取存储键
const getChatHistoryKey = (novelId: string) => `ai-chat-history-${novelId}`;

export const AiWritingDialog: React.FC<AiWritingDialogProps> = ({
  isOpen,
  onOpenChange,
  novelId,
  outlineContent = '',
  detailedOutlineContent = '',
  chapterOutlineContent = '',
  materialContent = '',
  summaryContent = '',
  imitationContent = ''
}) => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [prompt, setPrompt] = useState('');
  const [selectedContext, setSelectedContext] = useState<string>('outline');
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = useState('chat');
  
  const scrollRef = useRef<HTMLDivElement>(null);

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
    // 最多保存20条对话
    const limitedHistory = history.slice(-20);
    localStorage.setItem(getChatHistoryKey(novelId), JSON.stringify(limitedHistory));
    setChatHistory(limitedHistory);
  };

  // 滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // 获取当前上下文内容
  const getContextContent = () => {
    switch (selectedContext) {
      case 'outline':
        return outlineContent;
      case 'detailed-outline':
        return detailedOutlineContent;
      case 'chapter-outline':
        return chapterOutlineContent;
      case 'material':
        return materialContent;
      case 'summary':
        return summaryContent;
      case 'imitation':
        return imitationContent;
      default:
        return '';
    }
  };

  // 获取系统提示词
  const getSystemPrompt = () => {
    return settings?.writingPrompt || '你是一个专业的小说写作助手，请根据用户的要求和提供的上下文内容，帮助用户进行创作。';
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

    if (checkLimit(2000)) { // 预估写作生成token消耗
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
      contextType: selectedContext,
      prompt: prompt
    };

    const newHistory = [...chatHistory, userMessage];
    setChatHistory(newHistory);
    setPrompt('');

    try {
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;

      // 构建上下文内容
      const contextContent = getContextContent();
      const contextLabel = contextTypes.find(c => c.value === selectedContext)?.label || '无';

      console.log("调用AI写作函数，URL:", apiUrl);
      console.log("请求负载:", {
        promptLength: prompt.length,
        promptPreview: prompt.substring(0, 50) + "...",
        userId: user?.id || "未登录",
        contextType: selectedContext,
        contextLabel,
        contextContentLength: contextContent.length
      });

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
          contextType: selectedContext,
          contextContent: contextContent,
          chatHistory: newHistory.slice(-10) // 发送最近10条历史记录
        })
      });

      console.log("响应状态:", response.status, response.statusText);
      
      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
        }
        
        console.error("错误响应:", errorText);
        
        let errorMessage = 'AI写作失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        
        // 提供更具体的错误信息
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
      console.log("AI写作成功，字符数:", data.content?.length || 0);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content || '抱歉，生成内容为空',
        timestamp: new Date(),
        contextType: selectedContext
      };

      const finalHistory = [...newHistory, assistantMessage];
      saveChatHistory(finalHistory);
      
      if (data.content) {
        toast.success('AI写作完成');
        
        // 触发token使用量更新
        const event = new CustomEvent('ai-operation-complete');
        window.dispatchEvent(event);
        
        // 自动切换到对话标签页
        setActiveTab('chat');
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
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            AI码字助手
            <Badge variant="secondary" className="text-xs">
              {totalTokens}/{tokenLimit} tokens
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat">对话</TabsTrigger>
            <TabsTrigger value="prompt">写作提示</TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="flex-1 flex flex-col space-y-4">
            {/* 聊天历史 */}
            <ScrollArea className="flex-1 min-h-[300px] max-h-[400px] border rounded-lg p-4" ref={scrollRef}>
              {chatHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                  <Bot className="w-8 h-8 mb-2" />
                  <p>开始您的AI写作对话吧！</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatHistory.map((message) => (
                    <div key={message.id} className="flex gap-3">
                      <div className="flex-shrink-0">
                        {message.role === 'user' ? (
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                            <User className="w-4 h-4 text-primary-foreground" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                            <Bot className="w-4 h-4 text-secondary-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{message.role === 'user' ? '您' : 'AI助手'}</span>
                          <span>{formatTime(message.timestamp)}</span>
                          {message.contextType && (
                            <Badge variant="outline" className="text-xs">
                              {contextTypes.find(c => c.value === message.contextType)?.label}
                            </Badge>
                          )}
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3 relative group">
                          <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                            onClick={() => handleCopyContent(message.content)}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* 输入区域 */}
            <Card>
              <CardContent className="p-4 space-y-4">
                {/* 上下文选择 */}
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium">上下文:</label>
                  <Select value={selectedContext} onValueChange={setSelectedContext}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {contextTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            {type.icon}
                            <span>{type.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="text-xs text-muted-foreground">
                    {contextTypes.find(c => c.value === selectedContext)?.description}
                  </div>
                </div>

                {/* 提示输入 */}
                <div className="space-y-2">
                  <Textarea
                    placeholder="请输入您的写作要求，比如：帮我写一段对话，描述主角的心理活动..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={isGenerating}
                    className="min-h-[80px]"
                  />
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                      上下文内容长度: {getContextContent().length} 字符
                    </div>
                    <div className="flex items-center gap-2">
                      {chatHistory.length > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleClearHistory}
                          disabled={isGenerating}
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          清空历史
                        </Button>
                      )}
                      <Button
                        onClick={handleSendMessage}
                        disabled={isGenerating || !prompt.trim()}
                        size="sm"
                      >
                        {isGenerating ? (
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        ) : (
                          <Send className="w-3 h-3 mr-1" />
                        )}
                        {isGenerating ? '生成中...' : '发送'}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prompt" className="flex-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">写作提示词设置</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">当前系统提示词:</h4>
                      <div className="bg-muted p-3 rounded-lg text-sm">
                        {getSystemPrompt()}
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h4 className="font-medium mb-2">可用上下文类型:</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {contextTypes.map((type) => (
                          <div key={type.value} className="flex items-center gap-2 p-2 border rounded">
                            {type.icon}
                            <div className="flex-1">
                              <div className="font-medium text-sm">{type.label}</div>
                              <div className="text-xs text-muted-foreground">{type.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      <p>💡 提示: 您可以在设置页面修改系统提示词来调整AI的写作风格。</p>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};