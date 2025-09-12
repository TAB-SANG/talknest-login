import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollText } from 'lucide-react';
import { LibraryFileSelector } from './LibraryFileSelector';
import { ContentViewEditDialog } from './ContentViewEditDialog';

interface SummaryPanelProps {
  novelId: string;
  currentChapterId?: string;
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({ novelId, currentChapterId }) => {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [importedContent, setImportedContent] = useState('');
  const [importedTitle, setImportedTitle] = useState('');

  const handleImport = (content: string) => {
    setImportedContent(content);
    setImportedTitle('导入的摘要内容');
    setViewDialogOpen(true);
  };

  const handleSave = (content: string) => {
    setImportedContent(content);
    // TODO: 实现保存到小说的逻辑
    console.log('保存摘要内容到小说:', content);
  };

  return (
    <>
      <div className="flex flex-col items-center space-y-1">
        <Button
          variant="outline"
          onClick={() => setSelectorOpen(true)}
          className="h-8 w-8 p-0"
          title="摘要"
        >
          <ScrollText className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground">摘要</span>
        
        <LibraryFileSelector
          open={selectorOpen}
          onOpenChange={setSelectorOpen}
          libraryType="summary"
          onImport={handleImport}
        />

        <ContentViewEditDialog
          open={viewDialogOpen}
          onOpenChange={setViewDialogOpen}
          content={importedContent}
          title={importedTitle}
          libraryType="summary"
          onSave={handleSave}
        />
      </div>
    </>
  );
};