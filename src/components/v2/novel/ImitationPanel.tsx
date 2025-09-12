import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { BookOpen } from 'lucide-react';
import { LibraryFileManagerDialog } from './LibraryFileManagerDialog';

interface ImitationPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const ImitationPanel: React.FC<ImitationPanelProps> = ({ novelId, currentChapterId }) => {
  const [managerOpen, setManagerOpen] = useState(false);

  const handleImport = (content: string) => {
    // TODO: 实现保存到小说的逻辑
    console.log('导入仿写内容到小说:', content, 'novelId:', novelId, 'currentChapterId:', currentChapterId);
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setManagerOpen(true)}
          className="h-8 w-8 p-0"
          title="仿写"
        >
          <BookOpen className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">仿写</span>
        
        <LibraryFileManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          libraryType="imitation"
          onImport={handleImport}
        />
      </div>
    </>
  );
};