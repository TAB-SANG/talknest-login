import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import ChapterOutlineTextViewer from '@/components/outline/ChapterOutlineTextViewer';
import { ChapterOutlineFile, ChapterOutline } from '@/types/outline';

interface ChapterOutlineViewerDialogProps {
  file: ChapterOutlineFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateTextContent: (fileId: string, textContent: string) => void;
  onRename: (fileId: string, newName: string) => void;
  onExport: (fileId: string) => void;
}

const ChapterOutlineViewerDialog: React.FC<ChapterOutlineViewerDialogProps> = ({
  file,
  open,
  onOpenChange,
  onUpdateTextContent,
  onRename,
  onExport
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] h-[90vh] p-0 flex flex-col">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle>
            {file ? `编辑章纲：${file.name}` : '章纲文件'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden min-h-0">
          <ChapterOutlineTextViewer
            file={file}
            onUpdateTextContent={onUpdateTextContent}
            onRename={onRename}
            onExport={onExport}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChapterOutlineViewerDialog;