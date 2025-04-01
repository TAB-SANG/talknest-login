
import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useApi } from '@/contexts/ApiContext';

const ConversationList = () => {
  const { 
    conversations, 
    currentConversation, 
    createNewConversation, 
    selectConversation,
    deleteConversation
  } = useApi();
  
  return (
    <div className="w-64 h-full border-r bg-sidebar flex flex-col">
      <div className="p-3">
        <Button 
          onClick={createNewConversation} 
          className="w-full justify-start"
          variant="outline"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          <span>新对话</span>
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {conversations.map((conversation) => (
            <div 
              key={conversation.id}
              className={`
                flex justify-between items-center rounded-md px-3 py-2 text-sm font-medium cursor-pointer
                ${conversation.id === currentConversation?.id 
                  ? 'bg-primary text-primary-foreground' 
                  : 'hover:bg-muted'}
              `}
              onClick={() => selectConversation(conversation.id)}
            >
              <div className="truncate">{conversation.title}</div>
              <Button
                variant="ghost"
                size="icon"
                className={`h-5 w-5 opacity-0 group-hover:opacity-100 ${
                  conversation.id === currentConversation?.id ? 'text-primary-foreground hover:text-primary-foreground/90' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conversation.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default ConversationList;
