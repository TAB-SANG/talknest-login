
import React, { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BookOpen, Send, PlusCircle, Book } from 'lucide-react';
import { Conversation } from '@/contexts/ApiContext';
import { Novel } from '@/types/novel';
import { Badge } from '@/components/ui/badge';

interface ChatAreaProps {
  conversation: Conversation | null;
  isProcessing: boolean;
  sendMessage: (content: string) => void;
  createNewConversation: () => void;
  currentNovel: Novel | null;
}

const ChatArea: React.FC<ChatAreaProps> = ({
  conversation,
  isProcessing,
  sendMessage,
  createNewConversation,
  currentNovel
}) => {
  const [message, setMessage] = useState('');

  // ⚠️ 重要：不要随意更改此处内容，时间格式化功能完整 ⚠️
  // 处理字符串格式的时间戳，确保兼容性和错误处理
  const formatTime = (timestamp: string | Date) => {
    try {
      let date: Date;
      if (typeof timestamp === 'string') {
        date = new Date(timestamp);
      } else {
        date = timestamp;
      }
      
      // 检查日期是否有效
      if (isNaN(date.getTime())) {
        console.warn('无效的时间戳:', timestamp);
        return '无效时间';
      }
      
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      console.error('格式化时间失败:', error, '时间戳:', timestamp);
      return '时间错误';
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isProcessing) {
      sendMessage(message);
      setMessage('');
    }
  };

  return (
    <div className="flex-1 flex flex-col content-3d">
      {/* 聊天历史 */}
      <ScrollArea className="flex-1 p-4">
        {conversation ? (
          <div className="space-y-4">
            {/* 显示当前小说信息 */}
            {currentNovel && (
              <div className="flex items-center gap-2 p-2 bg-primary/10 rounded-lg mb-4">
                <Book className="h-5 w-5 text-primary" />
                <div>
                  <span className="text-sm font-medium">当前小说：</span>
                  <Badge variant="outline" className="ml-1">
                    {currentNovel.title}
                  </Badge>
                </div>
              </div>
            )}
            
            {conversation.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    msg.role === 'user'
                      ? 'message-3d user'
                      : 'message-3d assistant'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  <div
                    className={`text-xs mt-1 ${
                      msg.role === 'user'
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            ))}
            {isProcessing && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg p-3 message-3d assistant">
                  <div className="flex items-center space-x-2">
                    <span>正在输入</span>
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center mb-4 card-3d">
              <BookOpen className="h-10 w-10 text-purple-500" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight purple-gradient-text">
              开始一个新对话
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
              {currentNovel ? (
                <>
                点击左侧"开始新对话"按钮开始聊天，AI 将根据您的指示为小说《{currentNovel.title}》创作内容
                </>
              ) : (
                <>
                请先在小说库中选择或创建一部小说，AI 将根据您的指示创作小说内容
                </>
              )}
            </p>
            <Button 
              onClick={createNewConversation}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
              disabled={!currentNovel}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              开始新对话
            </Button>
          </div>
        )}
      </ScrollArea>
      
      {/* 消息输入区域 */}
      <div className="border-t p-4 bg-gradient-to-r from-white to-purple-50/30">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            placeholder={currentNovel 
              ? `为《${currentNovel.title}》输入创作指令...` 
              : "请先在小说库中选择或创建一部小说..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 bg-white/80 focus:bg-white transition-colors shadow-sm input-3d"
            disabled={isProcessing || !conversation || !currentNovel}
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={isProcessing || !message.trim() || !conversation || !currentNovel}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-sm hover:shadow-md transition-all button-3d"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <div className="text-xs text-muted-foreground text-center mt-2">
          {currentNovel 
            ? `输入您的小说创作需求，AI将为《${currentNovel.title}》生成内容` 
            : "请先在小说库中选择或创建一部小说"}
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
