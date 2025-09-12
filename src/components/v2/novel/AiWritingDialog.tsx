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
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Bot, 
  User, 
  Brain, 
  Loader2, 
  Send, 
  Trash2,
  Copy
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
}

// 获取存储键
const getChatHistoryKey = (novelId: string) => `ai-chat-history-${novelId}`;

export const AiWritingDialog: React.FC<AiWritingDialogProps> = ({
  isOpen,
  onOpenChange,
  novelId
}) => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // 可用的上下文类型 - 参考大纲生成的类型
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
      selectedContexts: selectedContexts
    };

    const newHistory = [...chatHistory, userMessage];
    setChatHistory(newHistory);
    setPrompt('');

    try {
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;

      // 构建上下文内容
      const contextContent = buildContextContent();

      console.log("调用AI写作函数，URL:", apiUrl);
      console.log("请求负载:", {
        promptLength: prompt.length,
        promptPreview: prompt.substring(0, 50) + "...",
        userId: user?.id || "未登录",
        selectedContextsCount: selectedContexts.length,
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

      // 发送请求到边缘函数 - 使用新的对话模式参数
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt: userMessage.content,
          userId: user?.id,
          systemPrompt: getSystemPrompt(),
          contextType: 'writing', // 标识为写作模式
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

  // 重置状态
  const handleClose = () => {
    setPrompt('');
    setSelectedContexts([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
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

        <div className="flex-1 flex flex-col space-y-4">
          {/* 上下文选择器 */}
          <div className="border rounded-lg p-4">
            <UniversalContextSelector
              onContextChange={setSelectedContexts}
              selectedContexts={selectedContexts}
              availableTypes={availableContextTypes}
              libraryType="material" // 这个参数现在不重要，因为我们有多种类型
            />
          </div>

          {/* 聊天历史 */}
          <ScrollArea className="flex-1 min-h-[300px] max-h-[400px] border rounded-lg p-4" ref={scrollRef}>
            {chatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <Bot className="w-8 h-8 mb-2" />
                <p>开始您的AI写作对话吧！</p>
                <p className="text-sm mt-1">选择上下文内容后，输入您的写作要求</p>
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
                        {message.selectedContexts && message.selectedContexts.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {message.selectedContexts.length} 个上下文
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
                      {message.selectedContexts && message.selectedContexts.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {message.selectedContexts.map((ctx, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {ctx.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* 输入区域 */}
          <Card>
            <CardContent className="p-4 space-y-4">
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
                    选择的上下文: {selectedContexts.length} 个
                    {selectedContexts.length > 0 && (
                      <span className="ml-2">
                        ({buildContextContent().length} 字符)
                      </span>
                    )}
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
        </div>
      </DialogContent>
    </Dialog>
  );
};