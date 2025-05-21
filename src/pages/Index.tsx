
import React, { useState, useRef } from 'react';
import { useApi } from '@/contexts/ApiContext';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ChatArea from '@/components/dashboard/ChatArea';

const Index = () => {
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
  
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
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
        createNewConversation={createNewConversation}
        selectConversation={selectConversation}
        updateConversationTitle={updateConversationTitle}
        deleteConversation={deleteConversation}
      />
      
      {/* 聊天区域 */}
      <ChatArea
        conversation={currentConversation}
        isProcessing={isProcessing}
        sendMessage={sendMessage}
        createNewConversation={createNewConversation}
      />
    </div>
  );
};

export default Index;
