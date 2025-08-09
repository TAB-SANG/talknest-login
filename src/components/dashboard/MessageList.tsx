
import React from 'react';
import { Loader2 } from 'lucide-react';
import SaveToChapterButton from './SaveToChapterButton';
import { Conversation } from '@/contexts/ApiContext';
import { Novel } from '@/types/novel';

interface Props {
  conversation: Conversation;
  currentNovel: Novel | null;
  formatTime: (timestamp: string | Date) => string;
  isProcessing: boolean;
}

const MessageList: React.FC<Props> = ({
  conversation,
  currentNovel,
  formatTime,
  isProcessing
}) => {
  const messages = conversation.messages;
  const lastUserIndex = React.useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') return i;
    }
    return -1;
  }, [messages]);

  return (
    <div className="space-y-4">
      {currentNovel && (
        // NovelInfoBar 已在 ChatArea 外层展示
        null
      )}
      {messages.map((msg, idx) => {
        const showSpinnerBelow = isProcessing && idx === lastUserIndex && msg.role === 'user';
        return (
          <React.Fragment key={msg.id}>
            <div
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  msg.role === 'user'
                    ? 'message-3d user'
                    : 'message-3d assistant'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
                <div
                  className={`text-xs mt-1 ${
                    msg.role === 'user'
                      ? 'text-primary-foreground/70'
                      : 'text-muted-foreground'
                  }`}
                >
                  {formatTime(msg.timestamp)}
                </div>
                {msg.role === 'assistant' && currentNovel && (
                  <div className="mt-2">
                    <SaveToChapterButton
                      content={msg.content}
                      novelId={currentNovel.id}
                      novelTitle={currentNovel.title}
                    />
                  </div>
                )}
              </div>
            </div>

            {showSpinnerBelow && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg p-3 message-3d assistant">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    <span className="text-xs">AI 正在输出…</span>
                  </div>
                </div>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default MessageList;
