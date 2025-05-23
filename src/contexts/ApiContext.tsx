import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useApiMessages } from '@/hooks/useApiMessages';
import { uid } from '@/utils/uid';
import { toast } from 'sonner';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

interface ApiContextType {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  createNewConversation: () => void;
  selectConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  deleteConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
  isProcessing: boolean;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

// 在ApiProvider内部，确保可以访问到AiContext
export function ApiProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { sendMessageToAI, isProcessing } = useApiMessages();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);

  // Load conversations from localStorage on mount
  useEffect(() => {
    const storedConversations = localStorage.getItem('conversations');
    if (storedConversations) {
      setConversations(JSON.parse(storedConversations));
    }
  }, []);

  // Save conversations to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('conversations', JSON.stringify(conversations));
  }, [conversations]);

  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: uid(),
      title: '新对话',
      messages: [],
      createdAt: new Date(),
    };
    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversation(newConversation);
  }, []);

  const selectConversation = useCallback((id: string) => {
    const conversation = conversations.find(c => c.id === id);
    if (conversation) {
      setCurrentConversation(conversation);
    }
  }, [conversations]);

  const sendMessage = useCallback(async (content: string) => {
    if (!currentConversation) {
      toast.error('请先选择或创建一个对话');
      return;
    }

    const newMessage: Message = {
      id: uid(),
      role: 'user',
      content: content,
      timestamp: new Date(),
    };

    // Optimistically update the UI
    setConversations(prev =>
      prev.map(c =>
        c.id === currentConversation.id
          ? { ...c, messages: [...c.messages, newMessage] }
          : c
      )
    );
    setCurrentConversation(prev =>
      prev?.id === currentConversation.id
        ? { ...prev, messages: [...prev.messages, newMessage] }
        : prev
    );

    try {
      const aiMessage = await sendMessageToAI(content);

      setConversations(prev =>
        prev.map(c =>
          c.id === currentConversation.id
            ? { ...c, messages: [...c.messages, aiMessage] }
            : c
        )
      );
      setCurrentConversation(prev =>
        prev?.id === currentConversation.id
          ? { ...prev, messages: [...prev.messages, aiMessage] }
          : prev
      );
    } catch (error) {
      // If there's an error, revert the UI update
      setConversations(prev =>
        prev.map(c =>
          c.id === currentConversation.id
            ? { ...c, messages: c.messages.filter(m => m.id !== newMessage.id) }
            : c
        )
      );
      setCurrentConversation(prev =>
        prev?.id === currentConversation.id
          ? { ...prev, messages: prev.messages.filter(m => m.id !== newMessage.id) }
          : prev
      );
    }
  }, [currentConversation, sendMessageToAI]);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (currentConversation?.id === id) {
      setCurrentConversation(null);
    }
  }, [currentConversation]);

  const updateConversationTitle = useCallback((id: string, title: string) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, title: title } : c))
    );
    setCurrentConversation(prev =>
      prev?.id === id ? { ...prev, title: title } : prev
    );
  }, []);

  // Ensure that ApiProvider is inside AiProvider in the app hierarchy
  // This function assumes AiProvider is a parent of ApiProvider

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
        isProcessing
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

export type { Message, Conversation };
