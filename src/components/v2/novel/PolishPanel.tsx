import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { PolishDialog } from './PolishDialog';

interface PolishPanelProps {
  novelId: string;
  currentChapterId?: string;
  chapterContent?: string;
  onUpdateContent?: (content: string) => void;
}

export const PolishPanel: React.FC<PolishPanelProps> = ({ 
  novelId, 
  currentChapterId, 
  chapterContent = '',
  onUpdateContent 
}) => {
  const [polishDialogOpen, setPolishDialogOpen] = useState(false);

  const handleSaveContent = (content: string) => {
    if (onUpdateContent) {
      onUpdateContent(content);
    }
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setPolishDialogOpen(true)}
          className="h-8 w-8 p-0"
          title="润色"
          disabled={!chapterContent.trim()}
        >
          <Sparkles className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">润色</span>
      </div>
      
      <PolishDialog
        open={polishDialogOpen}
        onOpenChange={setPolishDialogOpen}
        originalContent={chapterContent}
        onSaveContent={handleSaveContent}
      />
    </>
  );
};