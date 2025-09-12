import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';

interface MaterialPanelProps {
  novelId: string;
}

export const MaterialPanel: React.FC<MaterialPanelProps> = ({ novelId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);

  const handleImport = (content: string) => {
    console.log('导入素材内容:', content);
    // TODO: 实现导入逻辑
  };

  return (
    <div className="flex flex-col items-center space-y-1">
      <Button
        variant="outline"
        onClick={() => setSelectorOpen(true)}
        className="h-8 w-8 p-0"
        title="素材"
      >
        <FileText className="w-4 h-4" />
      </Button>
      <span className="text-xs text-muted-foreground">素材</span>
      
      <LibraryFileSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        libraryType="material"
        onImport={handleImport}
      />
    </div>
  );
};