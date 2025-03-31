
import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useSettings } from './SettingsContext';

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
  const { settings, getSettings } = useSettings();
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
      // 获取最新设置
      const currentSettings = await getSettings();
      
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
      
      // 使用设置中的提示词生成回复
      const writingPrompt = currentSettings.writingPrompt || 
        '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。';
      
      const writingContext = currentSettings.writingContext || '';
      
      // Mock AI response
      let responseText = "根据您的需求，我已生成以下小说内容：\n\n";
      responseText += "《神秘之城》第一章\n\n";
      responseText += "夕阳西下，余晖洒在古老的城墙上，镀上一层金色的光芒。林默站在城门前，仰望着这座传说中的神秘之城，心中满是期待与不安。\n\n";
      responseText += "\"终于到了，\" 他低声自语，\"我找了这么久的地方。\"\n\n";
      responseText += "城门两侧的守卫面无表情地注视着来往的行人，他们身着统一的暗红色制服，腰间佩戴着闪着寒光的佩剑。林默深吸一口气，整理了一下衣领，大步走向城门。\n\n";
      responseText += "...\n\n";
      responseText += "这是一个模拟的 AI 生成内容。在实际应用中，会根据您在设置库中配置的提示词和上下文环境，通过 AI 模型生成更符合您需求的小说内容。";
      
      if (writingContext) {
        responseText += "\n\n(已使用您配置的上下文环境作为参考)";
      }
      
      const assistantMessage: Message = {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content: responseText,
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
  }, [isProcessing, currentConversationId, createNewConversation, getSettings]);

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
