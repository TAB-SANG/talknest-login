import React from 'react';
import { useApi } from '@/contexts/ApiContext';
import { WritingStatusIndicator } from '@/components/dashboard/WritingStatusIndicator';
import { cn } from '@/lib/utils';

interface WriterWaitOverlayProps {
  className?: string;
}

export const WriterWaitOverlay: React.FC<WriterWaitOverlayProps> = ({ className }) => {
  const { isProcessing, currentAiTask } = useApi();
  if (!(isProcessing && currentAiTask === 'writing')) return null;

  return (
    <WritingStatusIndicator
      isProcessing={isProcessing}
      className={cn(className)}
    />
  );
};

export default WriterWaitOverlay;
