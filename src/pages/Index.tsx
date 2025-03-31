
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi, Conversation } from '@/contexts/ApiContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { PlusCircle, Send, FolderOpen, BookOpen, User, Database } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const { 
    conversations, 
    currentConversation, 
    createNewConversation, 
    selectConversation,
    sendMessage,
    isProcessing
  } = useApi();
  
  const [message, setMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessage(message);
      setMessage('');
    }
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-screen bg-background">
      {/* 侧边栏 */}
      <div className="w-64 flex flex-col border-r bg-muted/20">
        {/* 标题 */}
        <div className="p-4">
          <h1 className="text-xl font-bold text-purple-600">神作助手</h1>
        </div>
        
        {/* 新建对话按钮 */}
        <div className="px-3 py-2">
          <Button 
            onClick={createNewConversation} 
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            开始新对话
          </Button>
        </div>
        
        {/* 我的对话标题 */}
        <div className="px-4 py-2 flex justify-between items-center">
          <span className="text-sm font-medium">我的对话</span>
          <span className="text-xs text-muted-foreground">
            {conversations.length}/15
          </span>
        </div>
        
        {/* 历史对话列表 */}
        <ScrollArea className="flex-1 px-3">
          <div className="space-y-1 py-2">
            {conversations.map((conv) => (
              <Button
                key={conv.id}
                variant="ghost"
                className={`w-full justify-start text-left truncate ${
                  currentConversation?.id === conv.id ? 'bg-accent' : ''
                }`}
                onClick={() => selectConversation(conv.id)}
              >
                <span className="truncate">{conv.title}</span>
              </Button>
            ))}
          </div>
        </ScrollArea>
        
        <Separator />
        
        {/* 工具区域 */}
        <div className="px-4 py-2">
          <h3 className="text-sm font-medium text-purple-600">工具</h3>
        </div>
        
        <div className="px-3 py-2 space-y-1">
          <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/knowledge-base')}>
            <Database className="mr-2 h-4 w-4 text-purple-400" />
            <span>知识库</span>
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/novel-editor')}>
            <FolderOpen className="mr-2 h-4 w-4 text-purple-400" />
            <span>小说库</span>
          </Button>
        </div>
        
        <div className="mt-auto p-3">
          <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/profile')}>
            <User className="mr-2 h-4 w-4" />
            <span>个人信息</span>
          </Button>
        </div>
      </div>
      
      {/* 聊天区域 */}
      <div className="flex-1 flex flex-col">
        {/* 聊天历史 */}
        <ScrollArea className="flex-1 p-4">
          {currentConversation ? (
            <div className="space-y-4">
              {currentConversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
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
                  <div className="max-w-[80%] rounded-lg p-3 bg-muted">
                    <div className="animate-pulse">正在输入...</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <h2 className="text-2xl font-semibold tracking-tight">
                开始一个新对话
              </h2>
              <p className="text-muted-foreground mb-8">
                点击左侧"开始新对话"按钮开始聊天
              </p>
              <Button 
                onClick={createNewConversation}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                开始新对话
              </Button>
            </div>
          )}
        </ScrollArea>
        
        {/* 消息输入区域 */}
        <div className="border-t p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              placeholder="输入消息..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1"
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={isProcessing || !message.trim()}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Index;
