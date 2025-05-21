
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

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportForContext: (content: string, type: ImportContextType) => void;
  targetContext: ImportContextType;
}

const ImportDialog = ({
  open,
  onOpenChange,
  onImportForContext,
  targetContext
}: ImportDialogProps) => {
  const { novels } = useNovel();

  const getContextTitle = () => {
    switch (targetContext) {
      case 'tagsContext':
        return '标签维度上下文';
      case 'writingContext':
        return '写作上下文';
      case 'summaryContext':
        return '摘要上下文';
      default:
        return '上下文';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>从小说库导入内容到{getContextTitle()}</DialogTitle>
          <DialogDescription>
            选择要导入的小说和具体内容项目
          </DialogDescription>
        </DialogHeader>
        
        <ImportDialogContent
          targetContext={targetContext}
          novels={novels}
          onOpenChange={onOpenChange}
          onImportForContext={onImportForContext}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
