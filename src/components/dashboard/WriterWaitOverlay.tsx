import React from 'react';
import { useAiGeneration } from '@/contexts/AiGenerationContext';
import { WritingStatusIndicator } from '@/components/dashboard/WritingStatusIndicator';
import { cn } from '@/lib/utils';

interface WriterWaitOverlayProps {
  className?: string;
}

export const WriterWaitOverlay: React.FC<WriterWaitOverlayProps> = ({ className }) => {
  const { isWritingProcessing } = useAiGeneration();

  if (!isWritingProcessing) return null;

  return (
    <WritingStatusIndicator
      isProcessing={isWritingProcessing}
      className={cn(className)}
    />
  );
};

export default WriterWaitOverlay;
