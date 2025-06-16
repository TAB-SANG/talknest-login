
import React from 'react';
import { useNovelState } from '@/hooks/useNovelState';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { HelpEnhancedDashboard } from '@/components/dashboard/HelpEnhancedDashboard';
import { ApiProvider } from '@/contexts/ApiContext';
import { useConversationOperations } from '@/hooks/useConversationOperations';

const Chat = () => {
  const { user } = useAuth();
  const { novels, currentNovel } = useNovelState();
  
  // 创建一个处理函数，不直接传递 createNewConversation
  const handleCreateNewConversation = () => {
    // 这里不需要调用 createNewConversation，因为它会在 ApiProvider 内部处理
    console.log('创建新对话请求');
  };

  return (
    <ProtectedRoute>
      <ApiProvider>
        <HelpEnhancedDashboard
          novels={novels}
          currentNovel={currentNovel}
          handleCreateNewConversation={handleCreateNewConversation}
        />
      </ApiProvider>
    </ProtectedRoute>
  );
};

export default Chat;
