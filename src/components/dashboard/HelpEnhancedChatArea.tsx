
import React, { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpen, PlusCircle, FolderOpen, HelpCircle } from 'lucide-react';
import { Conversation } from '@/contexts/ApiContext';
import { Novel } from '@/types/novel';
import { useNavigate } from 'react-router-dom';
import NovelInfoBar from './NovelInfoBar';
import MessageList from './MessageList';
import MessageInputBar from './MessageInputBar';
import { HelpModeToggle } from '@/components/help/HelpModeToggle';
import { QuickHelpPanel } from '@/components/help/QuickHelpPanel';
import { ChatMode } from '@/hooks/useChatMode';
import { useSoftwareGuide } from '@/hooks/useSoftwareGuide';
import { useAiHelper } from '@/hooks/useAiHelper';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface HelpEnhancedChatAreaProps {
  conversation: Conversation | null;
  isProcessing: boolean;
  sendMessage: (content: string, mode?: ChatMode) => void;
  createNewConversation: () => void;
  currentNovel: Novel | null;
  novels: Novel[];
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const HelpEnhancedChatArea: React.FC<HelpEnhancedChatAreaProps> = ({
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
  
  // 网络状态监控
  const { isConnected, connectionType } = useNetworkStatus();
  
  const {
    quickHelp,
    isHelpMode,
    setIsHelpMode,
    hasRelevantGuides,
    currentPath
  } = useSoftwareGuide();
  
  const {
    sendHelpRequest,
    enhanceUserMessage,
    getSmartSuggestions,
    isProcessingHelp
  } = useAiHelper();
  
  // 处理时间跟踪
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isProcessing || isProcessingHelp) {
      setProcessingTime(0);
      interval = setInterval(() => {
        setProcessingTime(prev => prev + 1);
      }, 1000);
    } else {
      setProcessingTime(0);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isProcessing, isProcessingHelp]);

  // 时间格式化函数
  const formatTime = (timestamp: string | Date) => {
    try {
      let date: Date;
      if (typeof timestamp === 'string') {
        date = new Date(timestamp);
      } else {
        date = timestamp;
      }
      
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

  // 处理发送消息
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !(isProcessing || isProcessingHelp)) {
      // 如果是帮助模式，使用专门的帮助处理
      if (isHelpMode) {
        try {
          await sendHelpRequest(message, 'chat');
          setMessage('');
        } catch (error) {
          console.error('发送帮助请求失败:', error);
        }
      } else {
        // 普通模式下，检查是否需要写作模式的小说选择
        if (mode === 'writing' && !currentNovel) {
          return;
        }
        
        // 智能增强用户消息
        const enhancedMessage = enhanceUserMessage(message);
        sendMessage(enhancedMessage, mode);
        setMessage('');
      }
    }
  };

  // 处理快速帮助问题点击
  const handleQuickHelpClick = async (question: string) => {
    if (isProcessingHelp || isProcessing) return;
    
    try {
      await sendHelpRequest(question, 'chat');
    } catch (error) {
      console.error('处理快速帮助失败:', error);
    }
  };

  // 前往小说库
  const handleGoToNovelLibrary = () => {
    navigate('/novel-editor');
  };

  // 确定当前的有效模式
  const effectiveMode = isHelpMode ? 'chat' : mode;
  const showNovelInfo = effectiveMode === 'writing' && currentNovel && !isHelpMode;
  const needsNovel = effectiveMode === 'writing' && !currentNovel && !isHelpMode;

  return (
    <div className="flex-1 flex flex-col content-3d relative">
      {/* 网络状态警告 */}
      {!isConnected && (
        <Alert className="m-4 border-red-200 bg-red-50">
          <AlertDescription className="text-red-800">
            网络连接已断开，请检查您的网络连接
          </AlertDescription>
        </Alert>
      )}

      {/* 增强的模式切换器 */}
      <div className="p-4 border-b bg-gradient-to-r from-white to-purple-50/30 space-y-3">
        {/* 帮助模式切换 */}
        <div className="flex items-center justify-between">
          <HelpModeToggle
            isHelpMode={isHelpMode}
            onToggle={setIsHelpMode}
            hasRelevantGuides={hasRelevantGuides}
          />
          
          {!isHelpMode && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">模式:</span>
              <select
                value={mode}
                onChange={(e) => onModeChange(e.target.value as ChatMode)}
                className="text-sm border rounded px-2 py-1"
              >
                <option value="writing">写作模式</option>
                <option value="chat">聊天模式</option>
              </select>
            </div>
          )}
        </div>
        
        {/* 快速帮助面板 */}
        {isHelpMode && quickHelp.length > 0 && (
          <QuickHelpPanel
            quickHelp={quickHelp}
            currentPath={currentPath}
            onQuestionClick={handleQuickHelpClick}
          />
        )}
      </div>

      <ScrollArea className="flex-1 p-4">
        {conversation ? (
          <>
            {showNovelInfo && <NovelInfoBar currentNovel={currentNovel} />}
            <MessageList
              conversation={conversation}
              currentNovel={currentNovel}
              formatTime={formatTime}
              isProcessing={isProcessing || isProcessingHelp}
            />
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center mb-4 card-3d">
              {isHelpMode ? (
                <HelpCircle className="h-10 w-10 text-blue-500" />
              ) : (
                <BookOpen className="h-10 w-10 text-purple-500" />
              )}
            </div>
            
            {isHelpMode ? (
              <div className="max-w-md space-y-4">
                <h2 className="text-2xl font-semibold tracking-tight blue-gradient-text">
                  软件使用助手
                </h2>
                <p className="text-muted-foreground">
                  我是您的专属软件使用顾问，可以帮助您学习和掌握本软件的所有功能。
                  点击上方的快速帮助问题，或直接询问任何使用问题。
                </p>
                <button 
                  onClick={createNewConversation}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-md hover:shadow-lg transition-all button-3d px-4 py-2 rounded text-white"
                >
                  <HelpCircle className="mr-2 h-4 w-4" />
                  开始咨询
                </button>
              </div>
            ) : effectiveMode === 'chat' ? (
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
        isProcessing={isProcessing || isProcessingHelp}
        onSend={handleSendMessage}
        disabled={isProcessing || isProcessingHelp || !conversation}
        currentNovel={currentNovel}
        conversationExists={!!conversation}
        novelsLength={novels.length}
        mode={effectiveMode}
        onImportOutline={(outlineContent) => {
          setMessage(prev => prev ? `${prev}\n\n${outlineContent}` : outlineContent);
        }}
      />
      
      {/* 增强的加载指示器 */}
      {(isProcessing || isProcessingHelp) && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-50">
          <LoadingIndicator
            isLoading={isProcessing || isProcessingHelp}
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

export default HelpEnhancedChatArea;
