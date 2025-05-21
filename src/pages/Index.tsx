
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
  X,
  Tag,
  Book
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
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
  const { user } = useAuth();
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
    <div className="flex h-screen bg-background window-3d">
      {/* 侧边栏按钮 - 移动端可见 */}
      <div className="md:hidden absolute z-10 top-4 left-4">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSidebar}
          className="h-8 w-8 button-3d"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* 增强版侧边栏 */}
      <div 
        className={`${sidebarVisible ? 'w-72' : 'w-0 md:w-18'} 
          transition-all duration-300 flex flex-col 
          border-r bg-sidebar shadow-lg
          dark:bg-sidebar
          relative overflow-hidden sidebar-3d-separator`}
        style={{
          boxShadow: '0 0 15px rgba(0, 0, 0, 0.1)',
          backgroundImage: sidebarVisible ? 'linear-gradient(180deg, rgba(247,249,255,1) 0%, rgba(240,240,255,1) 100%)' : 'none',
        }}
      >
        <div className="absolute inset-0 bg-purple-50/50 backdrop-blur-[2px] dark:bg-purple-900/10 z-0"></div>
        
        {/* 侧边栏切换按钮 - 桌面端可见 */}
        <div className="hidden md:flex justify-end p-2 relative z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors button-3d"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        </div>
        
        {/* 用户编码 - 付费用户可见 */}
        {user?.isVip && user?.userCode && sidebarVisible && (
          <div className="px-4 pt-3 relative z-10">
            <div className="flex items-center gap-2 bg-gradient-to-r from-primary/20 to-purple-50 rounded-md p-2 shadow-sm">
              <Tag className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                推荐码: {user.userCode}
              </span>
            </div>
          </div>
        )}
        
        {/* 标题 */}
        <div className={`p-4 ${!sidebarVisible && 'md:hidden'} relative z-10`}>
          <h1 className="text-xl font-bold purple-gradient-text">
            神作助手
            <div className="h-1 w-12 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full mt-1"></div>
          </h1>
        </div>
        
        {/* 新建对话按钮 */}
        <div className={`px-4 py-2 ${!sidebarVisible && 'md:hidden'} relative z-10`}>
          <Button 
            onClick={createNewConversation} 
            className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            {sidebarVisible && <span>开始新对话</span>}
          </Button>
        </div>
        
        {/* 我的对话标题 */}
        <div className={`px-4 py-3 flex justify-between items-center ${!sidebarVisible && 'md:hidden'} relative z-10`}>
          <span className="text-sm font-semibold text-purple-800 dark:text-purple-300">我的对话</span>
          <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-medium dark:bg-purple-800/40 dark:text-purple-200 card-3d">
            {conversations.length}/15
          </span>
        </div>
        
        {/* 历史对话列表 */}
        <ScrollArea className="flex-1 px-3 relative z-10">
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
                        className="h-8 text-sm bg-white/80 focus:bg-white transition-colors input-3d"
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
                        className="h-6 w-6 hover:bg-green-100 hover:text-green-600 transition-colors button-3d" 
                        onClick={handleSaveEdit}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 hover:bg-red-100 hover:text-red-600 transition-colors button-3d" 
                        onClick={handleCancelEdit}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        className={`flex-1 justify-start text-left truncate relative overflow-hidden transition-all ${
                          currentConversation?.id === conv.id 
                            ? 'bg-gradient-to-r from-purple-100 to-purple-50 text-purple-700 dark:from-purple-800/30 dark:to-purple-900/20 dark:text-purple-200 card-3d' 
                            : 'hover:bg-purple-50 dark:hover:bg-purple-900/20'
                        }`}
                        onClick={() => selectConversation(conv.id)}
                      >
                        <span className="truncate">{conv.title}</span>
                        {currentConversation?.id === conv.id && (
                          <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-purple-500"></div>
                        )}
                      </Button>
                      
                      <div className="hidden group-hover:flex items-center">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 hover:bg-blue-100 hover:text-blue-600 transition-colors button-3d" 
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
                              className="h-6 w-6 hover:bg-red-100 hover:text-red-600 transition-colors button-3d"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="card-3d">
                            <AlertDialogHeader>
                              <AlertDialogTitle>确认删除对话</AlertDialogTitle>
                              <AlertDialogDescription>
                                您确定要删除该对话吗？此操作无法撤销。
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="button-3d">取消</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteConversation(conv.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 button-3d"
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
                    className={`${currentConversation?.id === conv.id ? 'bg-purple-100 text-purple-700 dark:bg-purple-800/30 dark:text-purple-200' : ''} h-9 w-9 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all button-3d`}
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
        
        <Separator className="my-2 bg-purple-200/50 dark:bg-purple-800/30" />
        
        {/* 工具区域 */}
        <div className={`px-4 py-2 ${!sidebarVisible && 'md:hidden'} relative z-10`}>
          <h3 className="text-sm font-semibold text-purple-800 dark:text-purple-300">工具</h3>
        </div>
        
        <div className="px-3 py-2 space-y-1 relative z-10">
          {sidebarVisible ? (
            <>
              <Button 
                variant="ghost" 
                className="w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d"
                onClick={() => navigate('/knowledge-base')}
              >
                <Database className="mr-2 h-4 w-4 text-purple-400 group-hover:text-purple-600 transition-colors" />
                <span>知识库</span>
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d"
                onClick={() => navigate('/novel-editor')}
              >
                <FolderOpen className="mr-2 h-4 w-4 text-purple-400 group-hover:text-purple-600 transition-colors" />
                <span>小说库</span>
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d"
                onClick={() => navigate('/outline-library')}
              >
                <Book className="mr-2 h-4 w-4 text-purple-400 group-hover:text-purple-600 transition-colors" />
                <span>大纲库</span>
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d"
                onClick={() => navigate('/settings')}
              >
                <Settings className="mr-2 h-4 w-4 text-purple-400 group-hover:text-purple-600 transition-colors" />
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
                className="h-9 w-9 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 button-3d"
              >
                <Database className="h-4 w-4 text-purple-400" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/novel-editor')}
                title="小说库"
                className="h-9 w-9 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 button-3d"
              >
                <FolderOpen className="h-4 w-4 text-purple-400" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/outline-library')}
                title="大纲库"
                className="h-9 w-9 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 button-3d"
              >
                <Book className="h-4 w-4 text-purple-400" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/settings')}
                title="设置库"
                className="h-9 w-9 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 button-3d"
              >
                <Settings className="h-4 w-4 text-purple-400" />
              </Button>
            </div>
          )}
        </div>
        
        <div className="mt-auto p-3 relative z-10">
          {sidebarVisible ? (
            <Button 
              variant="ghost" 
              className="w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d"
              onClick={() => navigate('/profile')}
            >
              <User className="mr-2 h-4 w-4 group-hover:text-purple-600 transition-colors" />
              <span>个人信息</span>
            </Button>
          ) : (
            <div className="hidden md:flex justify-center">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/profile')}
                title="个人信息"
                className="h-9 w-9 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 button-3d"
              >
                <User className="h-4 w-4" />
              </Button>
            </div>
          )}
          
          {/* 应用版本信息 */}
          {sidebarVisible && (
            <div className="mt-3 text-center">
              <span className="text-xs text-purple-400 dark:text-purple-500">神作助手 v1.0</span>
            </div>
          )}
        </div>
      </div>
      
      {/* 聊天区域 */}
      <div className="flex-1 flex flex-col content-3d">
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
                点击左侧"开始新对话"按钮开始聊天，AI 将根据您的指示创作小说内容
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
        </ScrollArea>
        
        {/* 消息输入区域 */}
        <div className="border-t p-4 bg-gradient-to-r from-white to-purple-50/30">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              placeholder="输入小说创作指令..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 bg-white/80 focus:bg-white transition-colors shadow-sm input-3d"
              disabled={isProcessing || !currentConversation}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={isProcessing || !message.trim() || !currentConversation}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-sm hover:shadow-md transition-all button-3d"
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
