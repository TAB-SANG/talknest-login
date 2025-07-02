
import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, X } from 'lucide-react';
import { Novel } from '@/types/novel';
import { ChatMode } from '@/hooks/useChatMode';
import { LoadingIndicator } from '@/components/common/LoadingIndicator';

interface Props {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isProcessing: boolean;
  onSend: (e: React.FormEvent) => void;
  disabled: boolean;
  currentNovel: Novel | null;
  conversationExists: boolean;
  novelsLength: number;
  mode: ChatMode;
}

const MessageInputBar: React.FC<Props> = ({
  value,
  onChange,
  isProcessing,
  onSend,
  disabled,
  currentNovel,
  conversationExists,
  novelsLength,
  mode
}) => {
  const getPlaceholder = () => {
    if (mode === 'chat') {
      return '与AI自由对话，问任何问题...';
    }
    
    if (!currentNovel) {
      return novelsLength === 0 
        ? "请先创建一本小说..." 
        : "请先选择一本小说...";
    }
    
    return `为《${currentNovel.title}》输入创作指令...`;
  };

  const getHelpText = () => {
    if (mode === 'chat') {
      return '在对话模式下，您可以与AI自由交流，不受小说创作格式限制';
    }
    
    if (novelsLength === 0) {
      return "请先在小说库中创建一本小说";
    }
    
    if (!currentNovel) {
      return "请先选择一本小说";
    }
    
    return `输入您的小说创作需求，AI将为《${currentNovel.title}》生成内容。支持指定字数，如"生成3000字的内容"`;
  };

  const isInputDisabled = () => {
    if (mode === 'chat') {
      return isProcessing || !conversationExists;
    }
    
    return isProcessing || !conversationExists || !currentNovel;
  };

  const isSendDisabled = () => {
    if (mode === 'chat') {
      return isProcessing || !value.trim() || !conversationExists;
    }
    
    return isProcessing || !value.trim() || !conversationExists || !currentNovel;
  };

  return (
    <div className="border-t p-4 bg-gradient-to-r from-white to-purple-50/30">
      <form onSubmit={onSend} className="flex gap-2">
        <Input
          placeholder={getPlaceholder()}
          value={value}
          onChange={onChange}
          className="flex-1 bg-white/80 focus:bg-white transition-colors shadow-sm input-3d"
          disabled={isInputDisabled()}
        />
        <Button 
          type="submit" 
          size="icon" 
          disabled={isSendDisabled()}
          className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-sm hover:shadow-md transition-all button-3d"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
      <div className="text-xs text-muted-foreground text-center mt-2">
        {getHelpText()}
      </div>
    </div>
  );
};

export default MessageInputBar;
