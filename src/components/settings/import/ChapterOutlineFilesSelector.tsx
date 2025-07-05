import React, { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { FileText, Clock, Hash } from 'lucide-react';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
import { ChapterOutlineFile } from '@/types/outline';
import { ImportedItem } from './types';

interface ChapterOutlineFilesSelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const ChapterOutlineFilesSelector: React.FC<ChapterOutlineFilesSelectorProps> = ({
  selectedItems,
  onItemSelection
}) => {
  const [chapterOutlineFiles, setChapterOutlineFiles] = useState<ChapterOutlineFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadChapterOutlineFiles();
  }, []);

  const loadChapterOutlineFiles = () => {
    try {
      setIsLoading(true);
      const files = ChapterOutlineService.getSortedFiles();
      setChapterOutlineFiles(files);
      console.log('加载章纲文件:', files.length, '个');
    } catch (error) {
      console.error('加载章纲文件失败:', error);
      setChapterOutlineFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  const isItemSelected = (fileId: string) => {
    return selectedItems.some(item => item.id === `chapter-outline-${fileId}` && item.type === 'chapter-outline-file');
  };

  const handleItemToggle = (file: ChapterOutlineFile) => {
    onItemSelection(
      `chapter-outline-${file.id}`,
      'chapter-outline-file',
      file.name
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">加载章纲文件中...</p>
        </div>
      </div>
    );
  }

  if (chapterOutlineFiles.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>暂无章纲文件</p>
          <p className="text-sm">请先生成章纲文件</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">章纲文件 ({chapterOutlineFiles.length})</h3>
      </div>

      <ScrollArea className="h-64 border rounded-md p-4">
        <div className="space-y-3">
          {chapterOutlineFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <Checkbox
                checked={isItemSelected(file.id)}
                onCheckedChange={() => handleItemToggle(file)}
                className="mt-1"
              />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                  <h4 className="text-sm font-medium truncate">{file.name}</h4>
                </div>
                
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                  <div className="flex items-center gap-1">
                    <Hash className="h-3 w-3" />
                    <span>{file.totalChapters} 章节</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(file.updatedAt)}</span>
                  </div>
                </div>
                
                {file.sourceOutlineName && (
                  <Badge variant="secondary" className="text-xs">
                    来源: {file.sourceOutlineName}
                  </Badge>
                )}
                
                {file.textContent && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {file.textContent.substring(0, 100)}...
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default ChapterOutlineFilesSelector;