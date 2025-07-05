import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import ChapterOutlineViewer from './ChapterOutlineViewer';
import { ChapterOutlineFile, ChapterOutline } from '@/types/outline';

interface ChapterOutlineViewerDialogProps {
  file: ChapterOutlineFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateChapter: (fileId: string, chapterId: string, updatedChapter: Partial<ChapterOutline>) => void;
  onDeleteChapter: (fileId: string, chapterId: string) => void;
  onExport: (fileId: string) => void;
}

const ChapterOutlineViewerDialog: React.FC<ChapterOutlineViewerDialogProps> = ({
  file,
  open,
  onOpenChange,
  onUpdateChapter,
  onDeleteChapter,
  onExport
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>
            {file ? `编辑章纲：${file.name}` : '章纲文件'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden">
          <ChapterOutlineViewer
            file={file}
            onUpdateChapter={onUpdateChapter}
            onDeleteChapter={onDeleteChapter}
            onExport={onExport}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChapterOutlineViewerDialog;