
import { useCallback } from 'react';
import { Conversation, Message } from '@/types/conversation';
import { uid } from '@/utils/uid';
import { toast } from 'sonner';

interface UseConversationOperationsProps {
  conversations: Conversation[];
  setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
  currentConversation: Conversation | null;
  setCurrentConversation: React.Dispatch<React.SetStateAction<Conversation | null>>;
}

export function useConversationOperations({
  conversations,
  setConversations,
  currentConversation,
  setCurrentConversation
}: UseConversationOperationsProps) {

  const createNewConversation = useCallback((title?: string) => {
    const newConversation: Conversation = {
      id: uid(),
      title: title || '新对话',
      messages: [],
      createdAt: new Date(),
    };
    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversation(newConversation);
  }, [setConversations, setCurrentConversation]);

  const selectConversation = useCallback((id: string) => {
    const conversation = conversations.find(c => c.id === id);
    if (conversation) {
      setCurrentConversation(conversation);
    }
  }, [conversations, setCurrentConversation]);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (currentConversation?.id === id) {
      setCurrentConversation(null);
    }
  }, [setConversations, currentConversation, setCurrentConversation]);

  const updateConversationTitle = useCallback((id: string, title: string) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, title: title } : c))
    );
    setCurrentConversation(prev =>
      prev?.id === id ? { ...prev, title: title } : prev
    );
  }, [setConversations, setCurrentConversation]);

  const addMessageToConversation = useCallback((message: Message) => {
    if (!currentConversation) {
      toast.error('请先选择或创建一个对话');
      return;
    }

    setConversations(prev =>
      prev.map(c =>
        c.id === currentConversation.id
          ? { ...c, messages: [...c.messages, message] }
          : c
      )
    );
    setCurrentConversation(prev =>
      prev?.id === currentConversation.id
        ? { ...prev, messages: [...prev.messages, message] }
        : prev
    );
  }, [currentConversation, setConversations, setCurrentConversation]);

  const removeMessageFromConversation = useCallback((messageId: string) => {
    if (!currentConversation) return;

    setConversations(prev =>
      prev.map(c =>
        c.id === currentConversation.id
          ? { ...c, messages: c.messages.filter(m => m.id !== messageId) }
          : c
      )
    );
    setCurrentConversation(prev =>
      prev?.id === currentConversation.id
        ? { ...prev, messages: prev.messages.filter(m => m.id !== messageId) }
        : prev
    );
  }, [currentConversation, setConversations, setCurrentConversation]);

  return {
    createNewConversation,
    selectConversation,
    deleteConversation,
    updateConversationTitle,
    addMessageToConversation,
    removeMessageFromConversation
  };
}
