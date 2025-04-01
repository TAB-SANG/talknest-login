
import React, { useState, useRef, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, PlusCircle, Pencil } from 'lucide-react';
import { useApi, Message, Conversation } from '@/contexts/ApiContext';
import ChatMessage from './ChatMessage';
import EmptyChatState from './EmptyChatState';
import TypingIndicator from './TypingIndicator';

interface ChatContentProps {
  conversation: Conversation | null;
}

const ChatContent = ({ conversation }: ChatContentProps) => {
  const { sendMessage, isProcessing, createNewConversation } = useApi();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation?.messages, isProcessing]);
  
  // Handle textarea resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Send message on Enter without Shift
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isProcessing) return;
    
    await sendMessage(input);
    setInput('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  if (!conversation) {
    return <EmptyChatState />;
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <ScrollArea className="flex-1">
        {conversation.messages.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            请输入您的写作需求，AI 写作助手会根据您的要求创作内容。
          </div>
        ) : (
          <>
            {conversation.messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isProcessing && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </ScrollArea>
      
      <div className="p-4 border-t bg-background">
        <div className="relative max-w-3xl mx-auto">
          <Textarea
            ref={textareaRef}
            placeholder="输入您的写作需求..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="pr-12 min-h-[100px] max-h-[200px] resize-none"
            disabled={isProcessing}
          />
          
          <Button
            size="icon"
            className="absolute right-2 bottom-2"
            onClick={handleSendMessage}
            disabled={!input.trim() || isProcessing}
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        <div className="text-xs text-muted-foreground text-center mt-2">
          AI 写作助手将根据您在设置中的提示词和上下文环境进行创作
        </div>
      </div>
    </div>
  );
};

export default ChatContent;
