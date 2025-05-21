
import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { useNovel } from '@/contexts/NovelContext';
import { ImportContextType } from './import/types';
import ImportDialogContent from './import/ImportDialogContent';
import { 
  ImportDialogProvider, 
  getDialogTitle, 
  getDialogDescription 
} from './import/context/ImportDialogContext';

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportForContext: (content: string, type: ImportContextType) => void;
  targetContext: ImportContextType;
  dialogType: 'novel' | 'knowledgeBase' | 'tagFiles';
}

const ImportDialog = ({
  open,
  onOpenChange,
  onImportForContext,
  targetContext,
  dialogType
}: ImportDialogProps) => {
  const { novels } = useNovel();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{getDialogTitle(dialogType, targetContext)}</DialogTitle>
          <DialogDescription>
            {getDialogDescription(dialogType)}
          </DialogDescription>
        </DialogHeader>
        
        <ImportDialogProvider targetContext={targetContext} dialogType={dialogType}>
          <ImportDialogContent
            targetContext={targetContext}
            dialogType={dialogType}
            novels={novels}
            onOpenChange={onOpenChange}
            onImportForContext={onImportForContext}
          />
        </ImportDialogProvider>
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
