import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Layers } from 'lucide-react';
import { LibraryFileManagerDialog } from './LibraryFileManagerDialog';

interface ChapterOutlinePanelProps {
  novelId: string;
}

export const ChapterOutlinePanel: React.FC<ChapterOutlinePanelProps> = ({ novelId }) => {
  const [managerOpen, setManagerOpen] = useState(false);

  const handleImport = (content: string) => {
    // TODO: 实现保存到小说的逻辑
    console.log('导入章纲内容到小说:', content, 'novelId:', novelId);
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setManagerOpen(true)}
          className="h-8 w-8 p-0"
          title="章纲"
        >
          <Layers className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">章纲</span>
        
        <LibraryFileManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          libraryType="chapter"
          onImport={handleImport}
        />
      </div>
    </>
  );
};