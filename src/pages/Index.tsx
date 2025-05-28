
import React, { useState, useEffect } from 'react';
import { useApi } from '@/contexts/ApiContext';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAi } from '@/contexts/AiContext';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ChatArea from '@/components/dashboard/ChatArea';
import { toast } from 'sonner';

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
  
  const { novels, currentNovel, selectNovel } = useAi();
  
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };
  
  // 当页面加载时，确保选中一个小说（使用第一个或当前的）
  useEffect(() => {
    if (novels.length > 0) {
      const storedNovelId = localStorage.getItem('currentNovelId');
      
      // 如果有已存储的小说ID并且该小说存在，则使用它
      if (storedNovelId && novels.some(novel => novel.id === storedNovelId)) {
        selectNovel(storedNovelId);
      } 
      // 否则使用第一个小说
      else if (!currentNovel) {
        selectNovel(novels[0].id);
        localStorage.setItem('currentNovelId', novels[0].id);
      }
    }
  }, [novels, currentNovel, selectNovel]);
  
  // 当当前小说改变时，更新localStorage
  useEffect(() => {
    if (currentNovel) {
      localStorage.setItem('currentNovelId', currentNovel.id);
    }
  }, [currentNovel]);

  // 修复的新建对话逻辑 - 确保选择了小说才能创建对话
  const handleCreateNewConversation = () => {
    if (!currentNovel) {
      toast.error('请先选择一本小说再开始对话');
      return;
    }
    
    if (novels.length === 0) {
      toast.error('请先在小说库中创建一本小说');
      return;
    }
    
    console.info('为小说创建新对话:', currentNovel.title);
    createNewConversation();
    toast.success(`已为《${currentNovel.title}》创建新对话`);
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
        sendMessage={sendMessage}
        createNewConversation={handleCreateNewConversation}
        currentNovel={currentNovel}
        novels={novels}
      />
    </div>
  );
};

export default Index;
