
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, MessageSquare } from 'lucide-react';

interface HelpModeToggleProps {
  isHelpMode: boolean;
  onToggle: (enabled: boolean) => void;
  hasRelevantGuides: boolean;
}

export function HelpModeToggle({ isHelpMode, onToggle, hasRelevantGuides }: HelpModeToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant={isHelpMode ? "default" : "outline"}
        size="sm"
        onClick={() => onToggle(!isHelpMode)}
        className={`transition-all ${isHelpMode ? 'bg-blue-500 hover:bg-blue-600' : 'hover:bg-blue-50'}`}
      >
        {isHelpMode ? (
          <>
            <HelpCircle className="h-4 w-4 mr-2" />
            帮助模式
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4 mr-2" />
            写作模式
          </>
        )}
      </Button>
      
      {hasRelevantGuides && (
        <Badge variant="secondary" className="text-xs">
          {isHelpMode ? '已启用页面指导' : '可用操作指南'}
        </Badge>
      )}
    </div>
  );
}
