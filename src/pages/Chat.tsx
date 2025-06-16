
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
  const { createNewConversation } = useConversationOperations();

  const handleCreateNewConversation = () => {
    createNewConversation('新对话');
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
