
import React, { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpen, PlusCircle, FolderOpen } from 'lucide-react';
import { Conversation } from '@/contexts/ApiContext';
import { Novel } from '@/types/novel';
import { useNavigate } from 'react-router-dom';
import NovelInfoBar from './NovelInfoBar';
import MessageList from './MessageList';
import MessageInputBar from './MessageInputBar';
import ModeToggle from './ModeToggle';
import { ChatMode } from '@/hooks/useChatMode';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ChatAreaProps {
  conversation: Conversation | null;
  isProcessing: boolean;
  sendMessage: (content: string, mode?: ChatMode) => void;
  createNewConversation: () => void;
  currentNovel: Novel | null;
  novels: Novel[];
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const ChatArea: React.FC<ChatAreaProps> = ({
  conversation,
  isProcessing,
  sendMessage,
  createNewConversation,
  currentNovel,
  novels,
  mode,
  onModeChange
}) => {
  const [message, setMessage] = useState('');
  const [processingTime, setProcessingTime] = useState(0);
  const navigate = useNavigate();
  const { isConnected, isReconnecting, connectionType } = useNetworkStatus();

  // 处理处理时间计算
  useEffect(() => {
    if (isProcessing) {
      const startTime = Date.now();
      const interval = setInterval(() => {
        setProcessingTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      
      return () => clearInterval(interval);
    } else {
      setProcessingTime(0);
    }
  }, [isProcessing]);

  // ⚠️ 重要：不要随意更改此处内容，时间格式化功能完整 ⚠️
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
      // 写作模式需要选择小说，聊天模式不需要
      if (mode === 'writing' && !currentNovel) {
        return;
      }
      sendMessage(message, mode);
      setMessage('');
    }
  };

  // 处理前往小说库的逻辑
  const handleGoToNovelLibrary = () => {
    navigate('/novel-editor');
  };

  const showNovelInfo = mode === 'writing' && currentNovel;
  const needsNovel = mode === 'writing' && !currentNovel;

  return (
    <div className="flex-1 flex flex-col content-3d">
      {/* 网络状态警告 */}
      {!isConnected && (
        <Alert className="m-2 border-orange-200 bg-orange-50">
          <AlertDescription className="flex items-center gap-2">
            <span className="text-orange-700">
              {isReconnecting ? '网络重连中...' : '网络连接异常，部分功能可能不可用'}
            </span>
          </AlertDescription>
        </Alert>
      )}

      {/* 模式切换器 */}
      <div className="p-4 border-b bg-gradient-to-r from-white to-purple-50/30">
        <ModeToggle mode={mode} onModeChange={onModeChange} />
      </div>

      <ScrollArea className="flex-1 p-4">
        {conversation ? (
          <>
            {showNovelInfo && <NovelInfoBar currentNovel={currentNovel} />}
            <MessageList
              conversation={conversation}
              currentNovel={currentNovel}
              formatTime={formatTime}
              isProcessing={isProcessing}
            />
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center mb-4 card-3d">
              <BookOpen className="h-10 w-10 text-purple-500" />
            </div>
            
            {mode === 'chat' ? (
              <div className="max-w-md space-y-4">
                <h2 className="text-2xl font-semibold tracking-tight purple-gradient-text">
                  AI对话助手
                </h2>
                <p className="text-muted-foreground">
                  在对话模式下，您可以与AI自由交流，询问任何问题，不受小说创作格式限制。
                </p>
                <button 
                  onClick={createNewConversation}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d px-4 py-2 rounded text-white"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  开始对话
                </button>
              </div>
            ) : novels.length === 0 ? (
              <div className="max-w-md space-y-4">
                <h2 className="text-2xl font-semibold tracking-tight purple-gradient-text">
                  创建您的第一本小说
                </h2>
                <p className="text-muted-foreground">
                  还没有小说？点击下方按钮前往小说库创建您的第一本小说，然后回来开始 AI 写作之旅。
                </p>
                <button 
                  onClick={handleGoToNovelLibrary}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d px-4 py-2 rounded text-white"
                >
                  <FolderOpen className="mr-2 h-4 w-4" />
                  前往小说库
                </button>
              </div>
            ) : needsNovel ? (
              <div className="max-w-md space-y-4">
                <h2 className="text-2xl font-semibold tracking-tight purple-gradient-text">
                  选择小说开始创作
                </h2>
                <p className="text-muted-foreground">
                  您有 {novels.length} 本小说，但尚未选择当前小说。请前往小说库选择一本小说进行创作。
                </p>
                <button 
                  onClick={handleGoToNovelLibrary}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d px-4 py-2 rounded text-white"
                >
                  <FolderOpen className="mr-2 h-4 w-4" />
                  选择小说
                </button>
              </div>
            ) : (
              <div className="max-w-md space-y-4">
                <h2 className="text-2xl font-semibold tracking-tight purple-gradient-text">
                  开始小说创作
                </h2>
                <p className="text-muted-foreground">
                  点击下方按钮开始与 AI 对话，为小说《{currentNovel.title}》创作精彩内容。支持指定字数要求。
                </p>
                <button 
                  onClick={createNewConversation}
                  className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d px-4 py-2 rounded text-white"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  开始创作
                </button>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
      
      <MessageInputBar
        value={message}
        onChange={e => setMessage(e.target.value)}
        isProcessing={isProcessing}
        onSend={handleSendMessage}
        disabled={isProcessing || !conversation || !isConnected}
        currentNovel={currentNovel}
        conversationExists={!!conversation}
        novelsLength={novels.length}
        mode={mode}
      />

      {/* 增强的加载指示器 */}
      {isProcessing && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-50">
          <LoadingIndicator
            isLoading={isProcessing}
            progress={processingTime > 0 ? Math.min((processingTime / 120) * 100, 95) : undefined}
            estimatedTime={Math.max(0, 120 - processingTime)}
            showProgress={processingTime > 10}
            networkStatus={!isConnected ? 'offline' : connectionType === 'slow-2g' ? 'slow' : 'online'}
            className="bg-white shadow-lg"
          />
        </div>
      )}
    </div>
  );
};

export default ChatArea;
