
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Send, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@supabase/supabase-js';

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
  const [originalContent, setOriginalContent] = useState('');
  const [polishRequirement, setPolishRequirement] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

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
          content: `原始创作内容：\n\n${decodedContent}`,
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
    if (!inputMessage.trim() && !polishRequirement.trim()) {
      toast.error('请输入润色要求或具体指导');
      return;
    }

    if (!user) {
      toast.error('请先登录');
      return;
    }

    setIsProcessing(true);

    // 添加用户消息
    const userMessage: Message = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: inputMessage || '请按照上方要求进行润色',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    try {
      const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY
      );

      const { data, error } = await supabase.functions.invoke('polish-ai', {
        body: {
          prompt: inputMessage,
          originalContent,
          polishRequirement
        }
      });

      if (error) {
        throw error;
      }

      if (!data?.content) {
        throw new Error('未获得润色结果');
      }

      // 添加AI回复
      const aiMessage: Message = {
        id: 'ai-' + Date.now(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMessage]);
      toast.success('润色完成');

    } catch (error) {
      console.error('润色失败:', error);
      toast.error('润色失败：' + (error.message || '请稍后重试'));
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 头部 */}
      <header className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h1 className="text-xl font-bold">AI 润色助手</h1>
            </div>
          </div>
        </div>
      </header>

      {/* 润色要求输入区 */}
      <div className="border-b p-4 bg-purple-50/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <h2 className="text-sm font-medium text-gray-700">润色要求（可选）</h2>
          <Textarea
            placeholder="请输入您的润色要求，例如：提升文学性、增强情感表达、优化节奏感等..."
            value={polishRequirement}
            onChange={(e) => setPolishRequirement(e.target.value)}
            rows={2}
            className="resize-none"
          />
        </div>
      </div>

      {/* 聊天区域 */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <Card className={`max-w-[80%] p-4 ${
                  message.role === 'user' 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-white border'
                }`}>
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  <div className={`text-xs mt-2 ${
                    message.role === 'user' 
                      ? 'text-purple-100' 
                      : 'text-gray-500'
                  }`}>
                    {formatTime(message.timestamp)}
                  </div>
                </Card>
              </div>
            ))}
            
            {isProcessing && (
              <div className="flex justify-start">
                <Card className="max-w-[80%] p-4 bg-white border">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>正在润色中...</span>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* 输入区域 */}
        <div className="border-t p-4 bg-white">
          <div className="flex gap-2">
            <Input
              placeholder="输入具体的润色指导或要求..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handlePolish();
                }
              }}
              disabled={isProcessing}
              className="flex-1"
            />
            <Button
              onClick={handlePolish}
              disabled={isProcessing}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-1" />
                  润色
                </>
              )}
            </Button>
          </div>
          <div className="text-xs text-gray-500 mt-2">
            按 Enter 发送，Shift + Enter 换行
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolishChat;
