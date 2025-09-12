import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { LibraryFileManagerDialog } from './LibraryFileManagerDialog';

interface OutlinePanelProps {
  novelId: string;
}

export const OutlinePanel: React.FC<OutlinePanelProps> = ({ novelId }) => {
  const [managerOpen, setManagerOpen] = useState(false);

  const handleImport = (content: string) => {
    // TODO: 实现保存到小说的逻辑
    console.log('导入大纲内容到小说:', content, 'novelId:', novelId);
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setManagerOpen(true)}
          className="h-8 w-8 p-0"
          title="大纲"
        >
          <FileText className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">大纲</span>
        
        <LibraryFileManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          libraryType="outline"
          onImport={handleImport}
        />
      </div>
    </>
  );
};