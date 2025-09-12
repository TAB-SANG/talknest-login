import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Layers } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';

interface ChapterOutlinePanelProps {
  novelId: string;
}

export const ChapterOutlinePanel: React.FC<ChapterOutlinePanelProps> = ({ novelId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);

  const handleImport = (content: string) => {
    console.log('导入章纲内容:', content);
    // TODO: 实现导入逻辑
  };

  return (
    <div className="flex flex-col items-center space-y-1">
      <Button
        variant="outline"
        onClick={() => setSelectorOpen(true)}
        className="h-8 w-8 p-0"
        title="章纲"
      >
        <Layers className="w-4 h-4" />
      </Button>
      <span className="text-xs text-muted-foreground">章纲</span>
      
      <LibraryFileSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        libraryType="chapter"
        onImport={handleImport}
      />
    </div>
  );
};