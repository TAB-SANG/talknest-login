import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollText } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';

interface SummaryPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({ novelId, currentChapterId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);

  const handleImport = (content: string) => {
    console.log('导入摘要内容:', content);
    // TODO: 实现导入逻辑
  };

  return (
    <div className="flex flex-col items-center space-y-1">
      <Button
        variant="outline"
        onClick={() => setSelectorOpen(true)}
        className="h-8 w-8 p-0"
        title="摘要"
      >
        <ScrollText className="w-4 h-4" />
      </Button>
      <span className="text-xs text-muted-foreground">摘要</span>
      
      <LibraryFileSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        libraryType="summary"
        onImport={handleImport}
      />
    </div>
  );
};