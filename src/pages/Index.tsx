
import React, { useState, useEffect } from 'react';
import { useApi } from '@/contexts/ApiContext';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAi } from '@/contexts/AiContext';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ChatArea from '@/components/dashboard/ChatArea';
import NovelSelectionDialog from '@/components/dashboard/NovelSelectionDialog';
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
  const [isNovelSelectionOpen, setIsNovelSelectionOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };
  
  // 清理可能存在的无效小说ID缓存，并确保使用最新的小说列表
  useEffect(() => {
    console.log('当前小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    const storedNovelId = localStorage.getItem('currentNovelId');
    if (storedNovelId && novels.length > 0) {
      // 检查存储的小说ID是否还存在
      const novelExists = novels.some(novel => novel.id === storedNovelId);
      if (!novelExists) {
        console.log('清理无效的小说ID缓存:', storedNovelId);
        localStorage.removeItem('currentNovelId');
        // 如果当前选中的小说不存在，选择第一个小说
        if (novels.length > 0) {
          console.log('选择第一个有效小说:', novels[0].title);
          selectNovel(novels[0].id);
          localStorage.setItem('currentNovelId', novels[0].id);
        }
      } else {
        // 小说存在，确保选中状态正确
        console.log('恢复已选择的小说:', storedNovelId);
        selectNovel(storedNovelId);
      }
    } else if (novels.length > 0 && !currentNovel) {
      // 没有缓存但有小说，选择第一个
      console.log('没有缓存，选择第一个小说:', novels[0].title);
      selectNovel(novels[0].id);
      localStorage.setItem('currentNovelId', novels[0].id);
    } else if (novels.length === 0) {
      // 没有小说，清理缓存
      console.log('没有小说，清理缓存');
      localStorage.removeItem('currentNovelId');
    }
  }, [novels, currentNovel, selectNovel]);
  
  // 当当前小说改变时，更新localStorage
  useEffect(() => {
    if (currentNovel) {
      console.log('更新当前小说缓存:', currentNovel.title);
      localStorage.setItem('currentNovelId', currentNovel.id);
    }
  }, [currentNovel]);

  // 新的创建对话逻辑 - 打开小说选择对话框
  const handleCreateNewConversation = () => {
    console.log('准备创建新对话，当前小说数量:', novels.length);
    
    if (novels.length === 0) {
      console.log('没有小说，跳转到小说编辑器');
      toast.error('请先在小说库中创建一本小说');
      return;
    }
    
    // 确保对话框获取的是最新的小说列表
    console.log('打开小说选择对话框，最新小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    setIsNovelSelectionOpen(true);
  };

  // 选择小说后创建对话 - 使用小说名称作为对话标题
  const handleSelectNovelForConversation = (novelId: string) => {
    console.log('用户选择小说ID:', novelId);
    console.log('可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    const selectedNovel = novels.find(n => n.id === novelId);
    if (selectedNovel) {
      console.log('找到选择的小说:', selectedNovel.title);
      selectNovel(novelId);
      localStorage.setItem('currentNovelId', novelId);
      // 使用小说名称创建对话
      createNewConversation(selectedNovel.title);
      toast.success(`已为《${selectedNovel.title}》创建新对话`);
    } else {
      console.error('未找到选择的小说:', novelId);
      console.error('当前小说列表:', novels);
      toast.error('选择的小说不存在，请重新选择');
    }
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
      
      {/* 小说选择对话框 - 传入最新的小说列表并添加调试信息 */}
      <NovelSelectionDialog
        isOpen={isNovelSelectionOpen}
        onClose={() => {
          console.log('关闭小说选择对话框');
          setIsNovelSelectionOpen(false);
        }}
        novels={novels}
        onSelectNovel={handleSelectNovelForConversation}
      />
    </div>
  );
};

export default Index;
