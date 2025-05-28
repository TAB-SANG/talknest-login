
import React, { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BookOpen, Send, PlusCircle, Book, FolderOpen } from 'lucide-react';
import { Conversation } from '@/contexts/ApiContext';
import { Novel } from '@/types/novel';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import SaveToChapterButton from './SaveToChapterButton';

interface ChatAreaProps {
  conversation: Conversation | null;
  isProcessing: boolean;
  sendMessage: (content: string) => void;
  createNewConversation: () => void;
  currentNovel: Novel | null;
  novels: Novel[];
}

const ChatArea: React.FC<ChatAreaProps> = ({
  conversation,
  isProcessing,
  sendMessage,
  createNewConversation,
  currentNovel,
  novels
}) => {
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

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
    if (message.trim() && !isProcessing && currentNovel) {
      sendMessage(message);
      setMessage('');
    }
  };

  // 处理前往小说库的逻辑
  const handleGoToNovelLibrary = () => {
    navigate('/novel-editor');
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
                  {/* 为AI消息添加保存按钮 */}
                  {msg.role === 'assistant' && currentNovel && (
                    <div className="mt-2">
                      <SaveToChapterButton
                        content={msg.content}
                        novelId={currentNovel.id}
                        novelTitle={currentNovel.title}
                      />
                    </div>
                  )}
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
              {novels.length === 0 ? '创建您的第一本小说' : '开始一个新对话'}
            </h2>
            
            {novels.length === 0 ? (
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground">
                  还没有小说？点击下方按钮前往小说库创建您的第一本小说，然后回来开始 AI 写作之旅。
                </p>
                <Button 
                  onClick={handleGoToNovelLibrary}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
                >
                  <FolderOpen className="mr-2 h-4 w-4" />
                  前往小说库
                </Button>
              </div>
            ) : !currentNovel ? (
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground">
                  您有 {novels.length} 本小说，但尚未选择当前小说。请前往小说库选择一本小说，或等待系统自动选择。
                </p>
                <Button 
                  onClick={handleGoToNovelLibrary}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
                >
                  <FolderOpen className="mr-2 h-4 w-4" />
                  选择小说
                </Button>
              </div>
            ) : (
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground">
                  点击下方按钮开始与 AI 对话，为小说《{currentNovel.title}》创作精彩内容。
                </p>
                <Button 
                  onClick={createNewConversation}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  开始新对话
                </Button>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
      
      {/* 消息输入区域 */}
      <div className="border-t p-4 bg-gradient-to-r from-white to-purple-50/30">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            placeholder={currentNovel 
              ? `为《${currentNovel.title}》输入创作指令...` 
              : novels.length === 0 
                ? "请先创建一本小说..." 
                : "请先选择一本小说..."}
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
          {novels.length === 0 
            ? "请先在小说库中创建一本小说"
            : !currentNovel 
              ? "请先选择一本小说" 
              : `输入您的小说创作需求，AI将为《${currentNovel.title}》生成内容`}
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
