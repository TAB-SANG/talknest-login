import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Send, FileText, Loader2 } from 'lucide-react';
import { Novel } from '@/types/novel';
import { ChatMode } from '@/hooks/useChatMode';
// 移除导入，现在使用统一的 AiThinkingOverlay
import ChapterOutlineSelector from './ChapterOutlineSelector';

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
  onImportOutline?: (outlineContent: string) => void;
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
  mode,
  onImportOutline
}) => {
  const [isOutlineSelectorOpen, setIsOutlineSelectorOpen] = useState(false);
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

  const handleImportOutline = (outlineContent: string) => {
    if (onImportOutline) {
      onImportOutline(outlineContent);
    }
  };

  const canImportOutline = mode === 'writing' && currentNovel && conversationExists;

  return (
    <>
      <div className="border-t p-4 bg-gradient-to-r from-white to-purple-50/30">
        <form onSubmit={onSend} className="flex gap-2">
          <div className="relative flex-1">
            <Input
              placeholder={getPlaceholder()}
              value={value}
              onChange={onChange}
              className="w-full pr-10 bg-white/80 focus:bg-white transition-colors shadow-sm input-3d"
              disabled={isInputDisabled()}
            />
            {isProcessing && (
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 text-primary"
                aria-live="polite"
                aria-label="正在输出"
              >
                <Loader2 className="h-4 w-4 animate-spin" />
              </span>
            )}
          </div>
          
          
          {canImportOutline && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setIsOutlineSelectorOpen(true)}
              disabled={isProcessing}
              title="导入章纲"
              className="shadow-sm hover:shadow-md transition-all"
            >
              <FileText className="h-4 w-4" />
            </Button>
          )}
          
          <LoadingButton 
            type="submit" 
            size="default" 
            variant="creative"
            loading={isProcessing}
            loadingText={mode === 'writing' ? 'AI创作中…' : '处理中…'}
            disabled={isSendDisabled()}
            className="button-3d min-w-[140px]"
          >
            <Send className="h-4 w-4 mr-2" />
            发送
          </LoadingButton>
        </form>
        <div className="text-xs text-muted-foreground text-center mt-2">
          {getHelpText()}
          {canImportOutline && (
            <div className="mt-1">
              <span>提示：点击 </span>
              <FileText className="inline h-3 w-3" />
              <span> 按钮可导入章纲文件</span>
            </div>
          )}
          {isProcessing && mode === 'writing' && (
            <div className="mt-2 text-primary font-medium">
              ⚡ AI正在创作中，预计需要1-4分钟，请耐心等待...
            </div>
          )}
        </div>
      </div>

      <ChapterOutlineSelector
        isOpen={isOutlineSelectorOpen}
        onClose={() => setIsOutlineSelectorOpen(false)}
        onSelect={handleImportOutline}
      />
    </>
  );
};

export default MessageInputBar;