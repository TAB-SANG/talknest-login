import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Archive } from 'lucide-react';
import { LibraryFileManagerDialog } from './LibraryFileManagerDialog';

interface MaterialPanelProps {
  novelId: string;
}

export const MaterialPanel: React.FC<MaterialPanelProps> = ({ novelId }) => {
  const [managerOpen, setManagerOpen] = useState(false);

  const handleImport = (content: string) => {
    // TODO: 实现保存到小说的逻辑
    console.log('导入素材内容到小说:', content, 'novelId:', novelId);
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setManagerOpen(true)}
          className="h-8 w-8 p-0"
          title="素材"
        >
          <Archive className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">素材</span>
        
        <LibraryFileManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          libraryType="material"
          onImport={handleImport}
        />
      </div>
    </>
  );
};