
import React, { useState } from 'react';
import ImportDialog from '@/components/settings/ImportDialog';
import { useNovelState } from '@/hooks/useNovelState';
import { toast } from 'sonner';

interface ImportPanelProps {
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
}

const ImportPanel = ({ 
  setTagsContext, 
  setWritingContext, 
  setSummaryContext 
}: ImportPanelProps) => {
  const { novels } = useNovelState();
  
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importType, setImportType] = useState<'tagsContext' | 'writingContext' | 'summaryContext' | null>(null);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<{id: string, type: string}[]>([]);

  const openImportDialog = (type: 'tagsContext' | 'writingContext' | 'summaryContext') => {
    setImportType(type);
    setImportDialogOpen(true);
    setSelectedNovelId(null);
    setSelectedItems([]);
  };

  const handleNovelSelect = (id: string) => {
    setSelectedNovelId(id);
    setSelectedItems([]);
  };

  const handleItemSelection = (id: string, type: string) => {
    setSelectedItems(prev => {
      const existingItem = prev.find(item => item.id === id && item.type === type);
      
      if (existingItem) {
        // Remove if already selected
        return prev.filter(item => !(item.id === id && item.type === type));
      } else {
        // Add if not selected
        return [...prev, { id, type }];
      }
    });
  };

  const handleImportContent = () => {
    if (!selectedNovelId || !importType || selectedItems.length === 0) return;
    
    const novel = novels.find(n => n.id === selectedNovelId);
    if (!novel) return;

    let contentsToImport: string[] = [];
    
    selectedItems.forEach(item => {
      if (item.type === 'summary') {
        if (novel.summary) {
          contentsToImport.push(novel.summary);
        }
      } else if (item.type === 'chapter') {
        const chapter = novel.chapters.find(c => c.id === item.id);
        if (chapter && chapter.content) {
          contentsToImport.push(chapter.content);
        }
      }
    });

    // Combine all selected content
    const combinedContent = contentsToImport.join('\n\n---\n\n');

    if (combinedContent) {
      switch (importType) {
        case 'tagsContext':
          const updatedTagsContext = (prevContext: string) => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent;
          setTagsContext(updatedTagsContext(""));
          break;
        case 'writingContext':
          const updatedWritingContext = (prevContext: string) => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent;
          setWritingContext(updatedWritingContext(""));
          break;
        case 'summaryContext':
          const updatedSummaryContext = (prevContext: string) => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent;
          setSummaryContext(updatedSummaryContext(""));
          break;
      }

      setImportDialogOpen(false);
      toast.success(`已导入 ${selectedItems.length} 个内容项`);
    }
  };

  return (
    <>
      <ImportDialog 
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        novels={novels}
        selectedNovelId={selectedNovelId}
        onNovelSelect={handleNovelSelect}
        selectedItems={selectedItems}
        onItemSelection={handleItemSelection}
        onImport={handleImportContent}
      />
    </>
  );
}

export default ImportPanel;
