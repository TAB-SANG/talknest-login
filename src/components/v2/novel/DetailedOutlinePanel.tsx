import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { List } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';

interface DetailedOutlinePanelProps {
  novelId: string;
}

export const DetailedOutlinePanel: React.FC<DetailedOutlinePanelProps> = ({ novelId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);

  const handleImport = (content: string) => {
    console.log('导入细纲内容:', content);
    // TODO: 实现导入逻辑
  };

  return (
    <div className="flex flex-col items-center space-y-1">
      <Button
        variant="outline"
        onClick={() => setSelectorOpen(true)}
        className="h-8 w-8 p-0"
        title="细纲"
      >
        <List className="w-4 h-4" />
      </Button>
      <span className="text-xs text-muted-foreground">细纲</span>
      
      <LibraryFileSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        libraryType="detailed"
        onImport={handleImport}
      />
    </div>
  );
};