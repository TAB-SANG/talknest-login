
import React from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, BookOpen } from 'lucide-react';
import { ChatMode } from '@/hooks/useChatMode';

interface ModeToggleProps {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const ModeToggle: React.FC<ModeToggleProps> = ({ mode, onModeChange }) => {
  return (
    <div className="flex bg-muted p-1 rounded-lg">
      <Button
        variant={mode === 'writing' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onModeChange('writing')}
        className="flex items-center gap-2"
      >
        <BookOpen className="h-4 w-4" />
        小说创作
      </Button>
      <Button
        variant={mode === 'chat' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onModeChange('chat')}
        className="flex items-center gap-2"
      >
        <MessageCircle className="h-4 w-4" />
        AI对话
      </Button>
    </div>
  );
};

export default ModeToggle;
