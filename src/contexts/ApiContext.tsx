
import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';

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

// Mock API Key - this would come from Supabase in the real implementation
const API_KEY = "mock-api-key-would-be-stored-in-supabase";

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('conversations');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(() => {
    return localStorage.getItem('currentConversationId');
  });
  
  const [isProcessing, setIsProcessing] = useState(false);

  // Get current conversation
  const currentConversation = conversations.find(c => c.id === currentConversationId) || null;

  // Save conversations to localStorage whenever they change
  React.useEffect(() => {
    localStorage.setItem('conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Save current conversation ID to localStorage
  React.useEffect(() => {
    if (currentConversationId) {
      localStorage.setItem('currentConversationId', currentConversationId);
    } else {
      localStorage.removeItem('currentConversationId');
    }
  }, [currentConversationId]);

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
  }, []);

  const selectConversation = useCallback((id: string) => {
    setCurrentConversationId(id);
  }, []);

  const updateConversationTitle = useCallback((id: string, title: string) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === id 
          ? { ...conv, title, updatedAt: new Date() } 
          : conv
      )
    );
  }, []);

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
  }, [conversations, currentConversationId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      // If no current conversation, create one
      if (!currentConversationId) {
        createNewConversation();
      }
      
      const userMessage: Message = {
        id: 'msg-' + Date.now(),
        role: 'user',
        content,
        timestamp: new Date(),
      };
      
      // Optimistically update the UI
      setConversations(prev => {
        return prev.map(conv => {
          if (conv.id === currentConversationId) {
            // Update conversation title if it's the first message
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
      
      // This would be an actual API call in production
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      // Mock AI response
      const responses = [
        "我理解您的问题，让我为您提供一个详细的回答。",
        "这是一个很好的问题。根据我的分析，有几点需要考虑...",
        "我可以从几个角度来解答这个问题。首先，让我们考虑...",
        "感谢您的提问。这个问题涉及到几个方面，我会逐一为您解析。",
        "您提出了一个有趣的观点。从技术角度来看，我认为...",
      ];
      
      const assistantMessage: Message = {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content: responses[Math.floor(Math.random() * responses.length)] + 
                 " \n\n这是一个模拟的 AI 回复，实际应用中会通过 API 调用 AI 模型获取回复。当您集成 Supabase 后，可以在后台添加真实的 AI API 密钥，实现真实的 AI 对话功能。",
        timestamp: new Date(),
      };
      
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
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, currentConversationId, createNewConversation]);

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
