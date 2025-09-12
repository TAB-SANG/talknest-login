import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { List } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';
import { ContentViewEditDialog } from './ContentViewEditDialog';

interface DetailedOutlinePanelProps {
  novelId: string;
}

export const DetailedOutlinePanel: React.FC<DetailedOutlinePanelProps> = ({ novelId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [importedContent, setImportedContent] = useState('');
  const [importedTitle, setImportedTitle] = useState('');

  const handleImport = (content: string) => {
    setImportedContent(content);
    setImportedTitle('导入的细纲内容');
    setViewDialogOpen(true);
  };

  const handleSave = (content: string) => {
    setImportedContent(content);
    // TODO: 实现保存到小说的逻辑
    console.log('保存细纲内容到小说:', content);
  };

  return (
    <>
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

        <ContentViewEditDialog
          open={viewDialogOpen}
          onOpenChange={setViewDialogOpen}
          content={importedContent}
          title={importedTitle}
          libraryType="detailed"
          onSave={handleSave}
        />
      </div>
    </>
  );
};