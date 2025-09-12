import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';

interface PolishPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const PolishPanel: React.FC<PolishPanelProps> = ({ novelId, currentChapterId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);

  const handleImport = (content: string) => {
    console.log('导入润色内容:', content);
    // TODO: 实现导入逻辑
  };

  return (
    <div className="flex flex-col items-center space-y-1">
      <Button
        variant="outline"
        onClick={() => setSelectorOpen(true)}
        className="h-8 w-8 p-0"
        title="润色"
      >
        <Sparkles className="w-4 h-4" />
      </Button>
      <span className="text-xs text-muted-foreground">润色</span>
      
      <LibraryFileSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        libraryType="polish"
        onImport={handleImport}
      />
    </div>
  );
};