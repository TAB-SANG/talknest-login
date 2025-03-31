
import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useSettings } from './SettingsContext';
import { useApiMessages } from '@/hooks/useApiMessages';
import { useApiConversations } from '@/hooks/useApiConversations';

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
};

type ApiContextType = {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  isProcessing: boolean;
  createNewConversation: () => void;
  selectConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  deleteConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
};

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const { conversations, setConversations, currentConversationId, setCurrentConversationId } = useApiConversations();
  const { isProcessing, sendMessageToAI } = useApiMessages();
  
  // Get current conversation
  const currentConversation = conversations.find(c => c.id === currentConversationId) || null;

  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: 'conv-' + Date.now(),
      title: '新对话',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversationId(newConversation.id);
  }, [setConversations, setCurrentConversationId]);

  const selectConversation = useCallback((id: string) => {
    setCurrentConversationId(id);
  }, [setCurrentConversationId]);

  const updateConversationTitle = useCallback((id: string, title: string) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === id 
          ? { ...conv, title, updatedAt: new Date() } 
          : conv
      )
    );
  }, [setConversations]);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(conv => conv.id !== id));
    
    if (currentConversationId === id) {
      const remaining = conversations.filter(conv => conv.id !== id);
      if (remaining.length > 0) {
        setCurrentConversationId(remaining[0].id);
      } else {
        setCurrentConversationId(null);
      }
    }
  }, [conversations, currentConversationId, setConversations, setCurrentConversationId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isProcessing) return;
    
    if (!currentConversationId) {
      createNewConversation();
    }

    // 添加用户消息
    const userMessage: Message = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    
    setConversations(prev => {
      return prev.map(conv => {
        if (conv.id === currentConversationId) {
          // 更新对话标题（如果是第一条消息）
          const title = conv.messages.length === 0 ? 
            content.slice(0, 30) + (content.length > 30 ? '...' : '') : 
            conv.title;
          
          return {
            ...conv,
            title,
            messages: [...conv.messages, userMessage],
            updatedAt: new Date(),
          };
        }
        return conv;
      });
    });
    
    // 发送消息到AI并接收回复
    try {
      const assistantMessage = await sendMessageToAI(content);
      
      setConversations(prev => {
        return prev.map(conv => {
          if (conv.id === currentConversationId) {
            return {
              ...conv,
              messages: [...conv.messages, assistantMessage],
              updatedAt: new Date(),
            };
          }
          return conv;
        });
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('发送消息失败，请重试');
    }
  }, [isProcessing, currentConversationId, createNewConversation, sendMessageToAI, setConversations]);

  return (
    <ApiContext.Provider
      value={{
        conversations,
        currentConversation,
        isProcessing,
        createNewConversation,
        selectConversation,
        sendMessage,
        deleteConversation,
        updateConversationTitle,
      }}
    >
      {children}
    </ApiContext.Provider>
  );
}

export function useApi() {
  const context = useContext(ApiContext);
  if (context === undefined) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
}
