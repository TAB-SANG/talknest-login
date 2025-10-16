
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ChatArea from '@/components/dashboard/ChatArea';
import { useApi } from '@/contexts/ApiContext';
import { useChatMode } from '@/hooks/useChatMode';

interface DashboardLayoutProps {
  novels: any[];
  currentNovel: any;
  handleCreateNewConversation: () => void;
}

export function DashboardLayout({ 
  novels, 
  currentNovel, 
  handleCreateNewConversation 
}: DashboardLayoutProps) {
  const { 
    conversations, 
    currentConversation, 
    selectConversation,
    sendMessage,
    isProcessing,
    deleteConversation,
    updateConversationTitle
  } = useApi();
  
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const { mode, setMode } = useChatMode();

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const handleSendMessage = (content: string, chatMode = mode) => {
    sendMessage(content, chatMode);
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

      {/* 侧边栏 */}
      <DashboardSidebar
        conversations={conversations}
        currentConversation={currentConversation}
        sidebarVisible={sidebarVisible}
        setSidebarVisible={setSidebarVisible}
        createNewConversation={handleCreateNewConversation}
        selectConversation={selectConversation}
        updateConversationTitle={updateConversationTitle}
        deleteConversation={deleteConversation}
        currentNovel={currentNovel}
        novels={novels}
      />
      
      {/* 聊天区域 */}
      <ChatArea
        conversation={currentConversation}
        isProcessing={isProcessing}
        sendMessage={handleSendMessage}
        createNewConversation={handleCreateNewConversation}
        currentNovel={currentNovel}
        novels={novels}
        mode={mode}
        onModeChange={setMode}
      />
    </div>
  );
}
