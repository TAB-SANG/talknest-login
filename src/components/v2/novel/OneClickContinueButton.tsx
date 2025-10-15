import React from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface OneClickContinueButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

const OneClickContinueButton: React.FC<OneClickContinueButtonProps> = ({
  onClick,
  disabled = false,
}) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="default"
            size="sm"
            onClick={onClick}
            disabled={disabled}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            一键续写
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>智能续写当前章节，自动读取相关上下文</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default OneClickContinueButton;
