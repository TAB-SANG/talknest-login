
import React, { createContext, useContext, useState } from 'react';
import { useApiMessages } from '@/hooks/useApiMessages';
import { useConversationStorage } from '@/hooks/useConversationStorage';
import { useConversationOperations } from '@/hooks/useConversationOperations';
import { Conversation, Message } from '@/types/conversation';
import { uid } from '@/utils/uid';
import { ChatMode } from '@/hooks/useChatMode';

interface ApiContextType {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  createNewConversation: (title?: string) => void;
  selectConversation: (id: string) => void;
  sendMessage: (content: string, mode?: ChatMode) => Promise<void>;
  deleteConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
  isProcessing: boolean;
  currentAiTask: 'writing' | 'chat' | 'polish' | 'help' | null;
  cancelCurrentRequest?: () => void;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const { sendMessageToAI, isProcessing, cancelCurrentRequest } = useApiMessages();
  const { conversations, setConversations } = useConversationStorage();
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [currentAiTask, setCurrentAiTask] = useState<'writing' | 'chat' | 'polish' | 'help' | null>(null);

  const {
    createNewConversation,
    selectConversation,
    deleteConversation,
    updateConversationTitle,
    addMessageToConversation,
    removeMessageFromConversation
  } = useConversationOperations({
    conversations,
    setConversations,
    currentConversation,
    setCurrentConversation
  });

  const sendMessage = async (content: string, mode: ChatMode = 'writing') => {
    console.log('ApiContext sendMessage 开始:', { content: content.substring(0, 50), mode, isProcessing });
    
    // 防止重复发送
    if (isProcessing) {
      console.log('已有消息正在处理中，忽略新请求');
      return;
    }

    // 设置当前AI任务类型
    setCurrentAiTask(mode);

    const newMessage: Message = {
      id: uid(),
      role: 'user',
      content: content,
      timestamp: new Date().toISOString(),
    };

    // Add user message
    addMessageToConversation(newMessage);
    console.log('用户消息已添加到对话中');

    try {
      // Get AI response
      console.log('开始调用AI生成回复');
      const aiMessage = await sendMessageToAI(content, mode);
      addMessageToConversation(aiMessage);
      console.log('AI消息已添加到对话中，响应长度:', aiMessage.content.length);
    } catch (error) {
      console.error('AI回复失败，移除用户消息:', error);
      // Remove user message if AI response fails
      removeMessageFromConversation(newMessage.id);
    } finally {
      // 清除当前AI任务
      setCurrentAiTask(null);
    }
  };

  return (
    <ApiContext.Provider
      value={{
        conversations,
        currentConversation,
        createNewConversation,
        selectConversation,
        sendMessage,
        deleteConversation,
        updateConversationTitle,
        isProcessing,
        currentAiTask,
        cancelCurrentRequest
      }}
    >
      {children}
    </ApiContext.Provider>
  );
}

export const useApi = () => {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
};

// Export types for use in other files
export type { Message, Conversation };
