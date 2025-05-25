
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Loader2 } from 'lucide-react';
import { ImportedItem } from './types';
import { OutlineFileService } from '@/services/OutlineFileService';
import { OutlineFile } from '@/types/outline';

interface OutlineFilesSelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const OutlineFilesSelector: React.FC<OutlineFilesSelectorProps> = ({
  selectedItems,
  onItemSelection
}) => {
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOutlineFiles();
  }, []);

  const loadOutlineFiles = async () => {
    try {
      setIsLoading(true);
      const files = await OutlineFileService.loadLocalFiles();
      // 只显示生成的大纲文件，不显示规则文件
      const generatedOutlines = files.filter(file => file.isGeneratedOutline);
      setOutlineFiles(generatedOutlines);
    } catch (error) {
      console.error('加载大纲文件失败:', error);
      setOutlineFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">加载大纲文件中...</span>
      </div>
    );
  }

  if (outlineFiles.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>暂无生成的大纲文件</p>
        <p className="text-sm">请先在大纲库中生成大纲文件</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium">
        选择要导入的大纲文件 ({outlineFiles.length} 个可用)
      </div>
      
      <ScrollArea className="h-[300px]">
        <div className="space-y-2">
          {outlineFiles.map((file) => {
            const isSelected = selectedItems.some(
              item => item.id === `outline-file-${file.id}` && item.type === 'outline-file'
            );

            return (
              <Card key={file.id} className="transition-colors hover:bg-accent/50">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() =>
                        onItemSelection(
                          `outline-file-${file.id}`,
                          'outline-file',
                          file.name
                        )
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-500 flex-shrink-0" />
                        <h4 className="font-medium truncate" title={file.name}>
                          {file.name}
                        </h4>
                      </div>
                      {file.content && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {file.content.substring(0, 100)}...
                        </p>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        创建时间: {new Date(file.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};

export default OutlineFilesSelector;
