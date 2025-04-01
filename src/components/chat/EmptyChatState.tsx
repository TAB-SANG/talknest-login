
import React from 'react';
import { Button } from '@/components/ui/button';
import { Pencil, PlusCircle } from 'lucide-react';
import { useApi } from '@/contexts/ApiContext';

const EmptyChatState = () => {
  const { createNewConversation } = useApi();
  
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <div className="mb-6 p-4 bg-primary/10 rounded-full">
        <Pencil className="h-12 w-12 text-primary" />
      </div>
      <h2 className="text-2xl font-bold mb-2">开始一个新对话</h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        欢迎使用 AI 写作助手。您可以向我提供写作需求，我会根据您的要求创作内容。
      </p>
      <Button onClick={createNewConversation}>
        <PlusCircle className="mr-2 h-4 w-4" />
        <span>开始创作</span>
      </Button>
    </div>
  );
};

export default EmptyChatState;
