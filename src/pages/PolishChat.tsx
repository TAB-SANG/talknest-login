
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useNovel } from '@/contexts/NovelContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Sparkles, Loader2, Copy, Check, Save } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import QuickActionPanel from '@/components/polish/QuickActionPanel';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const PolishChat = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { novels, addChapter } = useNovel();
  const [originalContent, setOriginalContent] = useState('');
  const [polishRequirement, setPolishRequirement] = useState('');
  const [hiddenPrompt, setHiddenPrompt] = useState(''); // 存储隐藏的提示词
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savingChapterId, setSavingChapterId] = useState<string | null>(null);

  useEffect(() => {
    const content = searchParams.get('content');
    if (content) {
      try {
        const decodedContent = decodeURIComponent(content);
        setOriginalContent(decodedContent);
        // 自动添加原始内容到聊天记录
        const initialMessage: Message = {
          id: 'original-' + Date.now(),
          role: 'assistant',
          content: `📝 原始创作内容：\n\n${decodedContent}`,
          timestamp: new Date().toISOString()
        };
        setMessages([initialMessage]);
      } catch (error) {
        console.error('解析内容失败:', error);
        toast.error('内容解析失败');
      }
    }
  }, [searchParams]);

  const handlePolish = async () => {
    if (!polishRequirement.trim()) {
      toast.error('请输入润色要求或具体指导');
      return;
    }

    if (!user) {
      toast.error('请先登录');
      return;
    }

    setIsProcessing(true);

    // 决定使用哪个提示词：如果有隐藏提示词就用隐藏的，否则用显示的
    const actualPrompt = hiddenPrompt || polishRequirement;

    // 添加用户消息（只显示用户看到的内容）
    const userMessage: Message = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: `🎯 润色要求：${polishRequirement}`,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      console.log('调用润色AI函数', {
        displayedPrompt: polishRequirement,
        actualPrompt: actualPrompt,
        originalContentLength: originalContent.length,
        userId: user.id
      });

      const { data, error } = await supabase.functions.invoke('polish-ai', {
        body: {
          prompt: actualPrompt, // 发送实际的提示词给AI
          originalContent,
          polishRequirement: actualPrompt
        }
      });

      console.log('润色AI响应:', { data, error });

      if (error) {
        console.error('润色AI调用错误:', error);
        throw new Error(error.message || '润色服务调用失败');
      }

      if (!data?.content) {
        throw new Error('未获得润色结果');
      }

      // 添加AI回复
      const aiMessage: Message = {
        id: 'ai-' + Date.now(),
        role: 'assistant',
        content: `✨ 润色结果：\n\n${data.content}`,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMessage]);
      toast.success('润色完成');
      setPolishRequirement(''); // 清空输入框
      setHiddenPrompt(''); // 清空隐藏提示词

    } catch (error) {
      console.error('润色失败:', error);
      const errorMessage = error.message || '润色服务暂时不可用，请稍后重试';
      toast.error('润色失败：' + errorMessage);
      
      // 添加错误消息
      const errorMsg: Message = {
        id: 'error-' + Date.now(),
        role: 'assistant',
        content: `❌ 润色失败：${errorMessage}`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return '时间错误';
    }
  };

  const copyToClipboard = async (text: string, messageId: string) => {
    try {
      // 清理文本内容，移除前缀标识符
      const cleanText = text
        .replace(/^📝 原始创作内容：\n\n/, '')
        .replace(/^🎯 润色要求：/, '')
        .replace(/^✨ 润色结果：\n\n/, '')
        .replace(/^❌ 润色失败：/, '');
      
      await navigator.clipboard.writeText(cleanText);
      setCopiedId(messageId);
      toast.success('已复制到剪贴板');
      
      // 2秒后重置复制状态
      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (error) {
      console.error('复制失败:', error);
      toast.error('复制失败');
    }
  };

  // 保存为最新章节的功能
  const saveAsLatestChapter = async (content: string, messageId: string) => {
    try {
      // 检查是否有小说
      if (!novels || novels.length === 0) {
        toast.error('请先创建小说');
        return;
      }

      // 获取当前选中的小说或最新的小说
      const currentNovelId = localStorage.getItem('currentNovelId');
      let targetNovel = novels.find(n => n.id === currentNovelId);
      
      if (!targetNovel) {
        targetNovel = novels[novels.length - 1]; // 使用最新的小说
      }

      if (!targetNovel) {
        toast.error('未找到可用的小说');
        return;
      }

      // 清理内容，移除前缀标识符
      const cleanContent = content
        .replace(/^📝 原始创作内容：\n\n/, '')
        .replace(/^✨ 润色结果：\n\n/, '')
        .replace(/^❌ 润色失败：/, '');

      setSavingChapterId(messageId);

      // 生成章节标题
      const chapterCount = targetNovel.chapters.length + 1;
      const chapterTitle = `第${chapterCount}章`;

      // 保存为新章节
      await addChapter(targetNovel.id, chapterTitle, cleanContent);
      
      toast.success(`已保存为《${targetNovel.title}》的最新章节`);
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败：' + (error.message || '未知错误'));
    } finally {
      setSavingChapterId(null);
    }
  };

  // 处理快捷键选择 - 接收名称和隐藏提示词
  const handleQuickAction = (actionName: string, hiddenPromptText: string) => {
    setPolishRequirement(actionName); // 显示快捷键名称
    setHiddenPrompt(hiddenPromptText); // 保存隐藏的提示词
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 固定的返回按钮和标题栏 */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b shadow-sm">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard')}
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h1 className="text-xl font-bold">AI 润色助手</h1>
            </div>
          </div>
        </div>
      </div>

      {/* 为固定头部留出空间 */}
      <div className="pt-20">
        {/* 悬浮的润色要求输入区 */}
        <div className="sticky top-20 border-b p-4 bg-purple-50/90 backdrop-blur-sm shadow-sm z-10">
          <div className="max-w-4xl mx-auto space-y-3">
            <h2 className="text-sm font-medium text-gray-700">润色要求</h2>
            <div className="flex gap-2">
              <Textarea
                placeholder="请输入您的润色要求，或使用右侧快捷键..."
                value={polishRequirement}
                onChange={(e) => {
                  setPolishRequirement(e.target.value);
                  setHiddenPrompt(''); // 清空隐藏提示词
                }}
                rows={3}
                className="resize-none flex-1 bg-white/80 backdrop-blur-sm"
                disabled={isProcessing}
              />
              <Button
                onClick={handlePolish}
                disabled={isProcessing || !polishRequirement.trim()}
                className="bg-purple-600 hover:bg-purple-700 self-end"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                    润色中
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-1" />
                    AI润色
                  </>
                )}
              </Button>
            </div>
            <div className="text-xs text-gray-500">
              💡 此输入框将始终悬浮在顶部，方便您随时输入新的润色要求
              {hiddenPrompt && (
                <span className="text-purple-600 ml-2">
                  🔒 使用快捷键模式（提示词已保密设置）
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="flex-1 flex">
          {/* 聊天区域 */}
          <div className="flex-1 max-w-4xl mx-auto w-full">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <Card className={`max-w-[85%] p-4 relative group ${
                      message.role === 'user' 
                        ? 'bg-purple-600 text-white' 
                        : 'bg-white border'
                    }`}>
                      <div className="whitespace-pre-wrap">{message.content}</div>
                      <div className={`text-xs mt-2 flex items-center justify-between ${
                        message.role === 'user' 
                          ? 'text-purple-100' 
                          : 'text-gray-500'
                      }`}>
                        <span>{formatTime(message.timestamp)}</span>
                        {message.role === 'assistant' && (
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                              onClick={() => copyToClipboard(message.content, message.id)}
                            >
                              {copiedId === message.id ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </Button>
                            {/* 只在润色结果消息上显示保存按钮 */}
                            {message.content.startsWith('✨ 润色结果：') && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0 text-gray-400 hover:text-green-600"
                                onClick={() => saveAsLatestChapter(message.content, message.id)}
                                disabled={savingChapterId === message.id}
                              >
                                {savingChapterId === message.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Save className="h-3 w-3" />
                                )}
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                ))}
                
                {isProcessing && (
                  <div className="flex justify-start">
                    <Card className="max-w-[85%] p-4 bg-white border">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                        <span>AI正在精心润色您的内容...</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        这可能需要几秒钟时间，请耐心等待
                      </div>
                    </Card>
                  </div>
                )}
                
                {/* 底部留白，避免内容被快捷键面板遮挡 */}
                <div className="h-96"></div>
              </div>
            </ScrollArea>
          </div>

          {/* 右侧快捷键面板 */}
          <div className="w-80 p-4 border-l bg-gray-50/50">
            <QuickActionPanel onSelectAction={handleQuickAction} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolishChat;
