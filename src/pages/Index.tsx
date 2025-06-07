
import React, { useState, useEffect } from 'react';
import { useApi } from '@/contexts/ApiContext';
import { Button } from '@/components/ui/button';
import { PanelLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNovel } from '@/contexts/NovelContext'; // 直接使用 NovelContext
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
  
  // 直接从 NovelContext 获取数据，而不是通过 AiContext
  const { novels, currentNovel, selectNovel } = useNovel();
  
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isNovelSelectionOpen, setIsNovelSelectionOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };
  
  // 强制清理无效的小说数据和缓存
  useEffect(() => {
    console.log('=== 数据一致性检查 - 直接从 NovelContext ===');
    console.log('NovelContext 中的小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    console.log('NovelContext 中的小说数量:', novels.length);
    
    // 获取localStorage中的数据进行比较
    const storedNovels = localStorage.getItem('novels');
    const storedNovelId = localStorage.getItem('currentNovelId');
    
    console.log('localStorage中的novels数据:', storedNovels);
    console.log('localStorage中的currentNovelId:', storedNovelId);
    
    if (novels.length === 0) {
      console.log('NovelContext 小说列表为空，清理所有相关缓存');
      localStorage.removeItem('currentNovelId');
      return;
    }
    
    // 检查当前选中的小说是否存在于小说列表中
    if (storedNovelId) {
      const novelExists = novels.some(novel => novel.id === storedNovelId);
      console.log(`检查小说ID ${storedNovelId} 是否在 NovelContext 中存在:`, novelExists);
      
      if (!novelExists) {
        console.log('检测到无效的小说ID，清理缓存并选择新的小说');
        localStorage.removeItem('currentNovelId');
        
        // 选择第一个有效的小说
        if (novels.length > 0) {
          const firstNovel = novels[0];
          console.log('从 NovelContext 选择第一个有效小说:', firstNovel.title, 'ID:', firstNovel.id);
          selectNovel(firstNovel.id);
          localStorage.setItem('currentNovelId', firstNovel.id);
        }
      } else {
        // 小说存在，确保选中状态正确
        console.log('小说在 NovelContext 中存在，确保选中状态正确');
        selectNovel(storedNovelId);
      }
    } else if (novels.length > 0) {
      // 没有缓存但有小说，选择第一个
      const firstNovel = novels[0];
      console.log('没有缓存，从 NovelContext 选择第一个小说:', firstNovel.title, 'ID:', firstNovel.id);
      selectNovel(firstNovel.id);
      localStorage.setItem('currentNovelId', firstNovel.id);
    }
    
    console.log('=== NovelContext 数据一致性检查完成 ===');
  }, [novels, selectNovel]);
  
  // 当当前小说改变时，更新localStorage
  useEffect(() => {
    if (currentNovel) {
      console.log('NovelContext 当前小说更新为:', currentNovel.title, 'ID:', currentNovel.id);
      localStorage.setItem('currentNovelId', currentNovel.id);
    }
  }, [currentNovel]);

  // 创建新对话 - 打开小说选择对话框
  const handleCreateNewConversation = () => {
    console.log('=== 准备创建新对话 - 使用 NovelContext 数据 ===');
    console.log('NovelContext 中的小说数量:', novels.length);
    console.log('NovelContext 可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    if (novels.length === 0) {
      console.log('NovelContext 中没有可用小说，跳转到小说编辑器');
      toast.error('请先在小说库中创建一本小说');
      return;
    }
    
    // 传递最新的小说列表给对话框
    console.log('打开小说选择对话框，传递 NovelContext 小说列表:', novels.length, '本');
    setIsNovelSelectionOpen(true);
  };

  // 选择小说后创建对话
  const handleSelectNovelForConversation = (novelId: string) => {
    console.log('=== 处理小说选择 - 使用 NovelContext 数据 ===');
    console.log('用户选择的小说ID:', novelId);
    console.log('NovelContext 当前可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    const selectedNovel = novels.find(n => n.id === novelId);
    if (selectedNovel) {
      console.log('在 NovelContext 中找到选择的小说:', selectedNovel.title);
      
      // 更新当前小说
      selectNovel(novelId);
      localStorage.setItem('currentNovelId', novelId);
      
      // 使用小说名称创建对话
      createNewConversation(selectedNovel.title);
      toast.success(`已为《${selectedNovel.title}》创建新对话`);
      
      console.log('对话创建成功，小说:', selectedNovel.title);
    } else {
      console.error('严重错误：在 NovelContext 中找不到选择的小说');
      console.error('选择的ID:', novelId);
      console.error('NovelContext 可用小说:', novels);
      toast.error('选择的小说不存在，请刷新页面重试');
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
      
      {/* 小说选择对话框 */}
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
