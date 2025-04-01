
import React from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Pencil } from 'lucide-react';

const TypingIndicator = () => {
  return (
    <div className="p-6 flex bg-chat-assistant border-b">
      <div className="mr-4 mt-1">
        <Avatar className="h-8 w-8">
          <div className="bg-primary h-full w-full flex items-center justify-center text-white text-xs font-medium">
            <Pencil className="h-4 w-4" />
          </div>
        </Avatar>
      </div>
      
      <div className="flex items-center">
        <div className="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
