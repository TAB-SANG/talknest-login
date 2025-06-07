
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useApiMessages } from '@/hooks/useApiMessages';
import { uid } from '@/utils/uid';
import { toast } from 'sonner';

// 导出接口定义，避免循环导入
// ⚠️ 重要：不要随意更改此处内容，对话系统时间戳功能完整 ⚠️
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // 使用 string 而不是 Date，避免 localStorage 序列化问题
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
  createNewConversation: (title?: string) => void;
  selectConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  deleteConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
  isProcessing: boolean;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { sendMessageToAI, isProcessing } = useApiMessages();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);

  // ⚠️ 重要：不要随意更改此处内容，localStorage 数据恢复功能完整 ⚠️
  // Load conversations from localStorage on mount with enhanced error handling
  useEffect(() => {
    try {
      const storedConversations = localStorage.getItem('conversations');
      if (storedConversations) {
        const parsed = JSON.parse(storedConversations);
        // 验证数据格式并确保时间戳格式正确
        if (Array.isArray(parsed)) {
          const validatedConversations = parsed.map(conv => ({
            ...conv,
            createdAt: conv.createdAt ? new Date(conv.createdAt) : new Date(),
            messages: conv.messages?.map((msg: any) => ({
              ...msg,
              timestamp: typeof msg.timestamp === 'string' ? msg.timestamp : new Date(msg.timestamp).toISOString()
            })) || []
          }));
          setConversations(validatedConversations);
          console.log('成功从 localStorage 恢复对话数据:', validatedConversations.length, '个对话');
        }
      }
    } catch (error) {
      console.error('加载对话失败:', error);
      // 如果数据损坏，清空并重新开始
      localStorage.removeItem('conversations');
      setConversations([]);
    }
  }, []);

  // Save conversations to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('conversations', JSON.stringify(conversations));
    } catch (error) {
      console.error('保存对话失败:', error);
    }
  }, [conversations]);

  const createNewConversation = useCallback((title?: string) => {
    const newConversation: Conversation = {
      id: uid(),
      title: title || '新对话',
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

  // ⚠️ 重要：不要随意更改此处内容，消息发送功能完整 ⚠️
  const sendMessage = useCallback(async (content: string) => {
    if (!currentConversation) {
      toast.error('请先选择或创建一个对话');
      return;
    }

    // 创建用户消息，使用 ISO 字符串格式的时间戳
    const newMessage: Message = {
      id: uid(),
      role: 'user',
      content: content,
      timestamp: new Date().toISOString(), // 使用 ISO 字符串格式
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
