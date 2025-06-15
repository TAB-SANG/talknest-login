
import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import { Novel } from '@/types/novel';

interface Props {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isProcessing: boolean;
  onSend: (e: React.FormEvent) => void;
  disabled: boolean;
  currentNovel: Novel | null;
  conversationExists: boolean;
  novelsLength: number;
}

const MessageInputBar: React.FC<Props> = ({
  value,
  onChange,
  isProcessing,
  onSend,
  disabled,
  currentNovel,
  conversationExists,
  novelsLength
}) => (
  <div className="border-t p-4 bg-gradient-to-r from-white to-purple-50/30">
    <form onSubmit={onSend} className="flex gap-2">
      <Input
        placeholder={currentNovel 
          ? `为《${currentNovel.title}》输入创作指令...` 
          : novelsLength === 0 
            ? "请先创建一本小说..." 
            : "请先选择一本小说..."}
        value={value}
        onChange={onChange}
        className="flex-1 bg-white/80 focus:bg-white transition-colors shadow-sm input-3d"
        disabled={isProcessing || !conversationExists || !currentNovel}
      />
      <Button 
        type="submit" 
        size="icon" 
        disabled={isProcessing || !value.trim() || !conversationExists || !currentNovel}
        className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-sm hover:shadow-md transition-all button-3d"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
    <div className="text-xs text-muted-foreground text-center mt-2">
      {novelsLength === 0 
        ? "请先在小说库中创建一本小说"
        : !currentNovel 
          ? "请先选择一本小说" 
          : `输入您的小说创作需求，AI将为《${currentNovel.title}》生成内容`}
    </div>
  </div>
);

export default MessageInputBar;
