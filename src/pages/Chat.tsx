
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApi, Message } from '@/contexts/ApiContext';
import { useNavigate } from 'react-router-dom';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Send,
  Loader2,
  PlusCircle,
  User,
  LogOut,
  Settings,
  Pencil,
  ChevronDown,
  Trash2
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

const ChatHeader = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const handleProfile = () => {
    navigate('/profile');
  };

  const handleSettings = () => {
    navigate('/settings');
  };
  
  return (
    <div className="flex items-center justify-between py-2 px-4 border-b">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold">AI 写作助手</h1>
      </div>
      
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleSettings}
          className="flex items-center gap-1"
        >
          <Settings className="h-4 w-4" />
          <span>设置</span>
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                <img src={user?.avatarUrl} alt={user?.displayName} />
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="flex items-center gap-2 p-2">
              <Avatar className="h-8 w-8">
                <img src={user?.avatarUrl} alt={user?.displayName} />
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user?.displayName}</span>
                <span className="text-xs text-muted-foreground">{user?.isVip ? '会员用户' : '免费用户'}</span>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleProfile}>
              <User className="mr-2 h-4 w-4" />
              <span>个人中心</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>退出登录</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

const ConversationList = () => {
  const { 
    conversations, 
    currentConversation, 
    createNewConversation, 
    selectConversation,
    deleteConversation
  } = useApi();
  
  return (
    <div className="w-64 h-full border-r bg-sidebar flex flex-col">
      <div className="p-3">
        <Button 
          onClick={createNewConversation} 
          className="w-full justify-start"
          variant="outline"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          <span>新对话</span>
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {conversations.map((conversation) => (
            <div 
              key={conversation.id}
              className={`
                flex justify-between items-center rounded-md px-3 py-2 text-sm font-medium cursor-pointer
                ${conversation.id === currentConversation?.id 
                  ? 'bg-primary text-primary-foreground' 
                  : 'hover:bg-muted'}
              `}
              onClick={() => selectConversation(conversation.id)}
            >
              <div className="truncate">{conversation.title}</div>
              <Button
                variant="ghost"
                size="icon"
                className={`h-5 w-5 opacity-0 group-hover:opacity-100 ${
                  conversation.id === currentConversation?.id ? 'text-primary-foreground hover:text-primary-foreground/90' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conversation.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

const ChatMessage = ({ message }: { message: Message }) => {
  const { user } = useAuth();
  
  return (
    <div 
      className={`p-6 flex ${
        message.role === 'assistant' 
          ? 'bg-chat-assistant border-b' 
          : 'bg-chat-user border-b'
      }`}
    >
      <div className="mr-4 mt-1">
        <Avatar className="h-8 w-8">
          {message.role === 'assistant' ? (
            <div className="bg-primary h-full w-full flex items-center justify-center text-white text-xs font-medium">
              <Pencil className="h-4 w-4" />
            </div>
          ) : (
            <img src={user?.avatarUrl} alt={user?.displayName} />
          )}
        </Avatar>
      </div>
      
      <div className="flex-1 message-container">
        <div className="font-medium mb-1">
          {message.role === 'assistant' ? 'AI 写作助手' : user?.displayName}
        </div>
        <div className="text-foreground whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    </div>
  );
};

const EmptyChatState = () => {
  const { createNewConversation } = useApi();
  
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <div className="mb-6 p-4 bg-primary/10 rounded-full">
        <Pencil className="h-12 w-12 text-primary" />
      </div>
      <h2 className="text-2xl font-bold mb-2">开始一个新对话</h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        欢迎使用 AI 写作助手。您可以向我提供写作需求，我会根据您的要求创作内容。
      </p>
      <Button onClick={createNewConversation}>
        <PlusCircle className="mr-2 h-4 w-4" />
        <span>开始创作</span>
      </Button>
    </div>
  );
};

const TypingIndicator = () => {
  return (
    <div className="p-6 flex bg-chat-assistant border-b">
      <div className="mr-4 mt-1">
        <Avatar className="h-8 w-8">
          <div className="bg-primary h-full w-full flex items-center justify-center text-white text-xs font-medium">
            <Pencil className="h-4 w-4" />
          </div>
        </Avatar>
      </div>
      
      <div className="flex items-center">
        <div className="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

const Chat = () => {
  const { isAuthenticated } = useAuth();
  const { 
    currentConversation, 
    sendMessage, 
    isProcessing,
    conversations,
    createNewConversation
  } = useApi();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Create new conversation if none exists
  useEffect(() => {
    if (isAuthenticated && conversations.length === 0) {
      createNewConversation();
    }
  }, [isAuthenticated, conversations.length, createNewConversation]);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentConversation?.messages, isProcessing]);
  
  // Handle textarea resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Send message on Enter without Shift
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isProcessing) return;
    
    await sendMessage(input);
    setInput('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <ChatHeader />
      
      <div className="flex flex-1 overflow-hidden">
        <ConversationList />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          {!currentConversation ? (
            <EmptyChatState />
          ) : (
            <>
              <ScrollArea className="flex-1">
                {currentConversation.messages.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    请输入您的写作需求，AI 写作助手会根据您的要求创作内容。
                  </div>
                ) : (
                  <>
                    {currentConversation.messages.map((message) => (
                      <ChatMessage key={message.id} message={message} />
                    ))}
                    {isProcessing && <TypingIndicator />}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </ScrollArea>
              
              <div className="p-4 border-t bg-background">
                <div className="relative max-w-3xl mx-auto">
                  <Textarea
                    ref={textareaRef}
                    placeholder="输入您的写作需求..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="pr-12 min-h-[100px] max-h-[200px] resize-none"
                    disabled={isProcessing}
                  />
                  
                  <Button
                    size="icon"
                    className="absolute right-2 bottom-2"
                    onClick={handleSendMessage}
                    disabled={!input.trim() || isProcessing}
                  >
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                
                <div className="text-xs text-muted-foreground text-center mt-2">
                  AI 写作助手将根据您在设置中的提示词和上下文环境进行创作
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
