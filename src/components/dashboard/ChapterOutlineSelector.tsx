import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  FileText, 
  Search, 
  Clock,
  Hash,
  ChevronRight
} from 'lucide-react';
import { ChapterOutlineFile } from '@/types/outline';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';

interface ChapterOutlineSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (outlineContent: string) => void;
}

const ChapterOutlineSelector: React.FC<ChapterOutlineSelectorProps> = ({
  isOpen,
  onClose,
  onSelect
}) => {
  const [files, setFiles] = useState<ChapterOutlineFile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState<ChapterOutlineFile | null>(null);

  // 加载章纲文件
  useEffect(() => {
    if (isOpen) {
      const allFiles = ChapterOutlineService.getSortedFiles();
      setFiles(allFiles);
    }
  }, [isOpen]);

  // 筛选文件
  const filteredFiles = files.filter(file => 
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (file.sourceOutlineName && file.sourceOutlineName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSelectFile = (file: ChapterOutlineFile) => {
    setSelectedFile(file);
  };

  const handleConfirm = () => {
    if (selectedFile) {
      // 将章纲内容格式化为文本
      let outlineContent = `章纲：${selectedFile.name}\n\n`;
      
      if (selectedFile.sourceOutlineName) {
        outlineContent += `来源大纲：${selectedFile.sourceOutlineName}\n\n`;
      }
      
      outlineContent += `总章数：${selectedFile.totalChapters}\n\n`;
      
      selectedFile.chapters
        .sort((a, b) => a.chapterNumber - b.chapterNumber)
        .forEach((chapter) => {
          outlineContent += `第${chapter.chapterNumber}章 ${chapter.title}\n`;
          outlineContent += `${chapter.content}\n\n`;
        });
      
      onSelect(outlineContent);
      onClose();
      setSelectedFile(null);
      setSearchTerm('');
    }
  };

  const handleClose = () => {
    onClose();
    setSelectedFile(null);
    setSearchTerm('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>选择章纲文件</DialogTitle>
          <DialogDescription>
            选择一个章纲文件导入到写作对话中，帮助AI更好地理解故事结构。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 搜索框 */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索章纲文件..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* 文件列表 */}
          <ScrollArea className="h-[400px] border rounded-lg">
            <div className="p-4 space-y-2">
              {filteredFiles.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>
                    {searchTerm ? '未找到匹配的章纲文件' : '暂无章纲文件'}
                  </p>
                  {!searchTerm && (
                    <p className="text-sm mt-1">
                      请先在大纲库中生成章纲文件
                    </p>
                  )}
                </div>
              ) : (
                filteredFiles.map((file) => (
                  <div
                    key={file.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors hover:bg-accent ${
                      selectedFile?.id === file.id ? 'ring-2 ring-primary bg-primary/5' : ''
                    }`}
                    onClick={() => handleSelectFile(file)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate mb-1">
                          {file.name}
                        </h4>
                        
                        {file.sourceOutlineName && (
                          <Badge variant="secondary" className="text-xs mb-2">
                            来源: {file.sourceOutlineName}
                          </Badge>
                        )}
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            <span>{file.totalChapters}章</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(file.updatedAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      {selectedFile?.id === file.id && (
                        <ChevronRight className="h-4 w-4 text-primary mt-1" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            取消
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={!selectedFile}
          >
            导入章纲
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ChapterOutlineSelector;