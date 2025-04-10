
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi, Conversation } from '@/contexts/ApiContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  PlusCircle, 
  Send, 
  FolderOpen, 
  BookOpen, 
  User, 
  Database, 
  PanelLeft, 
  Settings,
  Edit2,
  Trash2,
  Check,
  X
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Index = () => {
  const navigate = useNavigate();
  const { 
    conversations, 
    currentConversation, 
    createNewConversation, 
    selectConversation,
    sendMessage,
    isProcessing,
    deleteConversation,
    updateConversationTitle
  } = useApi();
  
  const [message, setMessage] = useState('');
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [editingConversationId, setEditingConversationId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isProcessing) {
      sendMessage(message);
      setMessage('');
    }
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const handleStartEdit = (conversation: Conversation) => {
    setEditingConversationId(conversation.id);
    setEditTitle(conversation.title);
    // 使用setTimeout确保在DOM更新后聚焦
    setTimeout(() => {
      if (editInputRef.current) {
        editInputRef.current.focus();
      }
    }, 0);
  };

  const handleCancelEdit = () => {
    setEditingConversationId(null);
  };

  const handleSaveEdit = () => {
    if (editingConversationId && editTitle.trim()) {
      updateConversationTitle(editingConversationId, editTitle);
      setEditingConversationId(null);
    }
  };

  const handleDeleteConversation = (id: string) => {
    deleteConversation(id);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* 侧边栏按钮 - 移动端可见 */}
      <div className="md:hidden absolute z-10 top-4 left-4">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          className="h-8 w-8"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* 侧边栏 */}
      <div className={`${sidebarVisible ? 'w-64' : 'w-0 md:w-16'} transition-all duration-300 flex flex-col border-r bg-muted/20 overflow-hidden`}>
        {/* 侧边栏切换按钮 - 桌面端可见 */}
        <div className="hidden md:flex justify-end p-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        </div>
        
        {/* 标题 */}
        <div className={`p-4 ${!sidebarVisible && 'md:hidden'}`}>
          <h1 className="text-xl font-bold text-purple-600">神作助手</h1>
        </div>
        
        {/* 新建对话按钮 */}
        <div className={`px-3 py-2 ${!sidebarVisible && 'md:hidden'}`}>
          <Button 
            onClick={createNewConversation} 
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            {sidebarVisible && <span>开始新对话</span>}
          </Button>
        </div>
        
        {/* 我的对话标题 */}
        <div className={`px-4 py-2 flex justify-between items-center ${!sidebarVisible && 'md:hidden'}`}>
          <span className="text-sm font-medium">我的对话</span>
          <span className="text-xs text-muted-foreground">
            {conversations.length}/15
          </span>
        </div>
        
        {/* 历史对话列表 */}
        <ScrollArea className="flex-1 px-3">
          <div className="space-y-1 py-2">
            {sidebarVisible ? (
              conversations.map((conv) => (
                <div key={conv.id} className="flex items-center group">
                  {editingConversationId === conv.id ? (
                    <div className="flex items-center w-full space-x-1">
                      <Input
                        ref={editInputRef}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="h-8 text-sm"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSaveEdit();
                          } else if (e.key === 'Escape') {
                            handleCancelEdit();
                          }
                        }}
                      />
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={handleSaveEdit}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={handleCancelEdit}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        className={`flex-1 justify-start text-left truncate ${
                          currentConversation?.id === conv.id ? 'bg-accent' : ''
                        }`}
                        onClick={() => selectConversation(conv.id)}
                      >
                        <span className="truncate">{conv.title}</span>
                      </Button>
                      
                      <div className="hidden group-hover:flex items-center">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEdit(conv);
                          }}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6 text-destructive"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>确认删除对话</AlertDialogTitle>
                              <AlertDialogDescription>
                                您确定要删除该对话吗？此操作无法撤销。
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>取消</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteConversation(conv.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                删除
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="hidden md:flex flex-col items-center space-y-4">
                {conversations.slice(0, 5).map((conv) => (
                  <Button
                    key={conv.id}
                    variant="ghost"
                    size="icon"
                    className={`${currentConversation?.id === conv.id ? 'bg-accent' : ''}`}
                    onClick={() => selectConversation(conv.id)}
                    title={conv.title}
                  >
                    <span className="font-medium">{conv.title.charAt(0)}</span>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
        
        <Separator />
        
        {/* 工具区域 */}
        <div className={`px-4 py-2 ${!sidebarVisible && 'md:hidden'}`}>
          <h3 className="text-sm font-medium text-purple-600">工具</h3>
        </div>
        
        <div className="px-3 py-2 space-y-1">
          {sidebarVisible ? (
            <>
              <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/knowledge-base')}>
                <Database className="mr-2 h-4 w-4 text-purple-400" />
                <span>知识库</span>
              </Button>
              <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/novel-editor')}>
                <FolderOpen className="mr-2 h-4 w-4 text-purple-400" />
                <span>小说库</span>
              </Button>
              <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/settings')}>
                <Settings className="mr-2 h-4 w-4 text-purple-400" />
                <span>设置库</span>
              </Button>
            </>
          ) : (
            <div className="hidden md:flex flex-col items-center space-y-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/knowledge-base')}
                title="知识库"
              >
                <Database className="h-4 w-4 text-purple-400" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/novel-editor')}
                title="小说库"
              >
                <FolderOpen className="h-4 w-4 text-purple-400" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/settings')}
                title="设置库"
              >
                <Settings className="h-4 w-4 text-purple-400" />
              </Button>
            </div>
          )}
        </div>
        
        <div className="mt-auto p-3">
          {sidebarVisible ? (
            <Button variant="ghost" className="w-full justify-start" onClick={() => navigate('/profile')}>
              <User className="mr-2 h-4 w-4" />
              <span>个人信息</span>
            </Button>
          ) : (
            <div className="hidden md:flex justify-center">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/profile')}
                title="个人信息"
              >
                <User className="h-4 w-4" />
              </Button>
            </div>
          )}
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
              placeholder="输入小说创作指令..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1"
              disabled={isProcessing || !currentConversation}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={isProcessing || !message.trim() || !currentConversation}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <div className="text-xs text-muted-foreground text-center mt-2">
            输入您的小说创作需求，AI将根据设置和知识库生成内容
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
