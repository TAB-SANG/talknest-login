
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

  const getDialogTitle = () => {
    switch (dialogType) {
      case 'novel':
        return `从小说库导入内容到${getContextTitle()}`;
      case 'knowledgeBase':
        return `从知识库导入内容到${getContextTitle()}`;
      case 'tagFiles':
        return `从标签维度文件导入内容到${getContextTitle()}`;
      default:
        return `导入内容到${getContextTitle()}`;
    }
  };

  const getDialogDescription = () => {
    switch (dialogType) {
      case 'novel':
        return '选择要导入的小说和具体内容项目';
      case 'knowledgeBase':
        return '选择要导入的知识库条目';
      case 'tagFiles':
        return '选择要导入的标签维度文件';
      default:
        return '选择要导入的内容';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
          <DialogDescription>
            {getDialogDescription()}
          </DialogDescription>
        </DialogHeader>
        
        <ImportDialogContent
          targetContext={targetContext}
          dialogType={dialogType}
          novels={novels}
          onOpenChange={onOpenChange}
          onImportForContext={onImportForContext}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
