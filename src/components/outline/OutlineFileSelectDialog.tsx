import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Calendar, Layers } from 'lucide-react';
import { OutlineFile } from '@/types/outline';

interface OutlineFileSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files: OutlineFile[];
  onSelectFile: (file: OutlineFile) => void;
}

const OutlineFileSelectDialog: React.FC<OutlineFileSelectDialogProps> = ({
  open,
  onOpenChange,
  files,
  onSelectFile
}) => {
  const [selectedFile, setSelectedFile] = useState<OutlineFile | null>(null);

  // 只显示生成的大纲文件
  const generatedOutlines = files.filter(file => file.isGeneratedOutline);

  const handleConfirm = () => {
    if (selectedFile) {
      onSelectFile(selectedFile);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getContentPreview = (file: OutlineFile) => {
    const content = file.outlineContent || file.content || '';
    return content.length > 100 ? content.substring(0, 100) + '...' : content;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            选择大纲文件生成章纲
          </DialogTitle>
          <DialogDescription>
            请选择一个生成的大纲文件，系统将基于该大纲生成详细的章节纲要
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
            <div className="space-y-3 p-1">
              {generatedOutlines.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">暂无可用的大纲文件</h3>
                  <p>请先生成一些大纲文件，然后再使用章纲生成功能</p>
                </div>
              ) : (
                generatedOutlines.map((file) => (
                  <Card
                    key={file.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedFile?.id === file.id 
                        ? 'ring-2 ring-primary bg-primary/5' 
                        : 'hover:bg-accent/50'
                    }`}
                    onClick={() => setSelectedFile(file)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base font-medium flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary" />
                            {file.name}
                          </CardTitle>
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(file.createdAt)}
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              生成大纲
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="text-sm text-muted-foreground">
                        <p className="line-clamp-3">{getContentPreview(file)}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={!selectedFile}
            className="min-w-[100px]"
          >
            生成章纲
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OutlineFileSelectDialog;