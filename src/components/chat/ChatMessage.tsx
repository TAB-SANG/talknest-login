
import React from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Pencil, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Message } from '@/contexts/ApiContext';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const { user } = useAuth();
  
  return (
    <div 
      className={`p-6 flex ${
        message.role === 'assistant' 
          ? 'bg-chat-assistant border-b' 
          : 'bg-chat-user border-b'
      }`}
    >
      <div className="mr-4 mt-1">
        <Avatar className="h-8 w-8">
          {message.role === 'assistant' ? (
            <div className="bg-primary h-full w-full flex items-center justify-center text-white text-xs font-medium">
              <Pencil className="h-4 w-4" />
            </div>
          ) : (
            user && user.user_metadata?.avatar_url ? (
              <img src={user.user_metadata.avatar_url} alt={user.user_metadata?.display_name || '用户'} />
            ) : (
              <div className="bg-secondary h-full w-full flex items-center justify-center">
                <UserIcon className="h-4 w-4" />
              </div>
            )
          )}
        </Avatar>
      </div>
      
      <div className="flex-1 message-container">
        <div className="font-medium mb-1">
          {message.role === 'assistant' ? 'AI 写作助手' : (user?.user_metadata?.display_name || '用户')}
        </div>
        <div className="text-foreground whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
