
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
    <div className="flex-1 flex flex-col bg-gradient-to-tr from-[#fff8fb] via-[#f3eaff] to-[#e7f0ff] md:bg-gradient-to-br window-3d transition-all duration-500">
      {/* 聊天历史 */}
      <ScrollArea className="flex-1 p-4 px-0 md:px-4">
        {conversation ? (
          <div className="space-y-4">
            {/* 显示当前小说信息 */}
            {currentNovel && (
              <div className="flex items-center gap-2 p-2 bg-gradient-to-r from-[#e7d7ff] to-[#daf1ff] rounded-xl mb-4 drop-shadow-sm border border-[#f3e3ff]">
                <Book className="h-5 w-5 text-[#8a4fff]" />
                <div>
                  <span className="text-sm font-bold text-[#7c3aed]">当前小说：</span>
                  <Badge variant="outline" className="ml-1 border-[#bca4fc] bg-white/90 text-[#7c3aed] font-semibold rounded-full px-3 py-0.5">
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
                  className={`max-w-[82%] shadow-xl border ${msg.role === 'user' ? 'border-[#efe1ff]' : 'border-[#fff1fd]'} 
                    rounded-2xl p-4 break-words transition-all duration-150
                    ${msg.role === 'user'
                      ? 'bg-gradient-to-tr from-[#f3e0ff] to-[#dde6ff] text-[#7c3aed] message-3d'
                      : 'bg-gradient-to-tr from-[#f7f2ff] via-[#f4ebff] to-[#edf6fd] text-[#3e1962] message-3d'
                    }`}
                  style={{
                    boxShadow: msg.role === 'user'
                      ? '0 2px 8px 0 rgba(138, 79, 255, 0.08)'
                      : '0 2px 12px 0 rgba(124, 58, 237, 0.09)'
                  }}
                >
                  <div className="whitespace-pre-wrap text-base leading-relaxed font-medium">{msg.content}</div>
                  <div
                    className={`text-xs mt-1 flex items-center gap-1 ${
                      msg.role === 'user'
                        ? 'text-[#a184e5]'
                        : 'text-[#c2bbee]'
                    }`}
                  >
                    {formatTime(msg.timestamp)}
                  </div>
                  {/* 为AI消息添加保存按钮 */}
                  {msg.role === 'assistant' && currentNovel && (
                    <div className="mt-3">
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
                <div className="max-w-[78%] rounded-2xl p-4 bg-gradient-to-tr from-[#f0eaff] to-[#f7efff] text-[#7c3aed] shadow-lg border border-[#f3e3ff] message-3d assistant">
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
            <div className="w-22 h-22 md:w-24 md:h-24 rounded-full bg-gradient-to-tr from-[#e9ddff] to-[#c3d3ff] flex items-center justify-center mb-5 card-3d shadow-3d-card animate-float">
              <BookOpen className="h-12 w-12 text-[#8a4fff]" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight purple-gradient-text mb-3">
              {novels.length === 0 ? '创建您的第一本小说' : '开始一个新对话'}
            </h2>
            
            {novels.length === 0 ? (
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground text-base">
                  还没有小说？点击下方按钮前往<a className="underline font-semibold text-[#7c3aed]" href="#">小说库</a>创建您的第一本小说，然后回来开始 AI 写作之旅。
                </p>
                <Button 
                  onClick={handleGoToNovelLibrary}
                  className="bg-gradient-to-r from-[#8a4fff] via-[#7c3aed] to-[#6d43d6] text-white shadow-lg hover:scale-105 transform transition-all button-3d font-bold px-6 py-3 rounded-lg"
                >
                  <FolderOpen className="mr-2 h-5 w-5" />
                  前往小说库
                </Button>
              </div>
            ) : !currentNovel ? (
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground text-base">
                  您有 {novels.length} 本小说，但尚未选择当前小说。请前往小说库选择一本小说，或等待系统自动选择。
                </p>
                <Button 
                  onClick={handleGoToNovelLibrary}
                  className="bg-gradient-to-r from-[#8a4fff] via-[#7c3aed] to-[#6d43d6] text-white shadow-lg hover:scale-105 transform transition-all button-3d font-bold px-6 py-3 rounded-lg"
                >
                  <FolderOpen className="mr-2 h-5 w-5" />
                  选择小说
                </Button>
              </div>
            ) : (
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground text-base">
                  点击下方按钮开始与 AI 对话，为小说《{currentNovel.title}》创作精彩内容。
                </p>
                <Button 
                  onClick={createNewConversation}
                  className="bg-gradient-to-r from-[#8a4fff] via-[#7c3aed] to-[#6d43d6] text-white shadow-lg hover:scale-105 transform transition-all button-3d font-bold px-6 py-3 rounded-lg"
                >
                  <PlusCircle className="mr-2 h-5 w-5" />
                  开始新对话
                </Button>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
      
      {/* 消息输入区域 */}
      <div className="border-t border-[#e6defa] p-4 bg-gradient-to-r from-[#f7f4fe] to-[#f3eaff] drop-shadow-md">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            placeholder={currentNovel 
              ? `为《${currentNovel.title}》输入创作指令...` 
              : novels.length === 0 
                ? "请先创建一本小说..." 
                : "请先选择一本小说..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 bg-white/90 focus:bg-white border-2 focus:border-[#8a4fff] border-[#ece6fd] rounded-lg shadow-[0_1.5px_8px_0_rgba(138,79,255,.08)] text-base focus:ring-2 focus:ring-[#8a4fff] input-3d transition-all font-medium"
            disabled={isProcessing || !conversation || !currentNovel}
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={isProcessing || !message.trim() || !conversation || !currentNovel}
            className="bg-gradient-to-r from-[#8a4fff] via-[#7c3aed] to-[#6d43d6] text-white shadow-lg hover:scale-110 transform transition-all button-3d h-12 w-12 rounded-full"
            style={{
              boxShadow: '0 4px 18px 0 rgba(124,58,237,0.13)'
            }}
          >
            <Send className="h-5 w-5" />
          </Button>
        </form>
        <div className="text-xs text-[#a78afe] text-center mt-2 font-semibold">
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

