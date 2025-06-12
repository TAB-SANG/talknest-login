
import { useState, useEffect } from 'react';
import { Conversation } from '@/types/conversation';

export function useConversationStorage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  // Load conversations from localStorage on mount
  useEffect(() => {
    try {
      const storedConversations = localStorage.getItem('conversations');
      if (storedConversations) {
        const parsed = JSON.parse(storedConversations);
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

  return { conversations, setConversations };
}
