import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2 } from 'lucide-react';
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
  const [isMaximized, setIsMaximized] = React.useState(false);
  
  return (
    <Dialog open={open} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) setIsMaximized(false);
    }}>
      <DialogContent className={isMaximized ? "max-w-[95vw] h-[95vh] p-0 flex flex-col" : "max-w-6xl max-h-[90vh] h-[90vh] p-0 flex flex-col"}>
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center justify-between">
            <span>{file ? `编辑章纲：${file.name}` : '章纲文件'}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMaximized(!isMaximized)}
              className="h-6 w-6"
            >
              {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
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