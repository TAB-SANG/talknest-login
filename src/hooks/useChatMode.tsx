
import { useState, useCallback } from 'react';

export type ChatMode = 'writing' | 'chat';

export function useChatMode() {
  const [mode, setMode] = useState<ChatMode>('writing');

  const switchToWriting = useCallback(() => {
    setMode('writing');
  }, []);

  const switchToChat = useCallback(() => {
    setMode('chat');
  }, []);

  const toggleMode = useCallback(() => {
    setMode(prev => prev === 'writing' ? 'chat' : 'writing');
  }, []);

  return {
    mode,
    isWritingMode: mode === 'writing',
    isChatMode: mode === 'chat',
    switchToWriting,
    switchToChat,
    toggleMode,
    setMode
  };
}
