
import React from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import NovelSelectionDialog from '@/components/dashboard/NovelSelectionDialog';
import { UserGuideButton } from '@/components/help/UserGuideButton';
import { useIndexLogic } from '@/hooks/useIndexLogic';
import { WriterWaitOverlay } from '@/components/dashboard/WriterWaitOverlay';

const Index = () => {
  const {
    novels,
    currentNovel,
    isNovelSelectionOpen,
    setIsNovelSelectionOpen,
    handleCreateNewConversation,
    handleSelectNovelForConversation
  } = useIndexLogic();

  return (
    <>
      {/* 使用说明按钮 - 固定在左上角 */}
      <UserGuideButton />
      {/* 全局写作等待遮罩：基于当前AI任务类型显示 */}
      <WriterWaitOverlay />
      
      <DashboardLayout
        novels={novels}
        currentNovel={currentNovel}
        handleCreateNewConversation={handleCreateNewConversation}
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
    </>
  );
};

export default Index;
