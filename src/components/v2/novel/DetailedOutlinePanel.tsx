import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { List } from 'lucide-react';
import { LibraryFileManagerDialog } from './LibraryFileManagerDialog';

interface DetailedOutlinePanelProps {
  novelId: string;
}

export const DetailedOutlinePanel: React.FC<DetailedOutlinePanelProps> = ({ novelId }) => {
  const [managerOpen, setManagerOpen] = useState(false);

  const handleImport = (content: string) => {
    // TODO: 实现保存到小说的逻辑
    console.log('导入细纲内容到小说:', content, 'novelId:', novelId);
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setManagerOpen(true)}
          className="h-8 w-8 p-0"
          title="卷岗"
        >
          <List className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">卷岗</span>
        
        <LibraryFileManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          libraryType="detailed"
          onImport={handleImport}
        />
      </div>
    </>
  );
};