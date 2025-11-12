import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { FileText, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export type LibraryType = 'imitation' | 'material';

interface LibraryFile {
  id: string;
  name: string;
  createdAt?: string;
}

interface LibraryFileMultiSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  libraryType: LibraryType;
  selectedFileIds: string[];
  onSelectionChange: (fileIds: string[]) => void;
  files: LibraryFile[];
}

const LibraryFileMultiSelector: React.FC<LibraryFileMultiSelectorProps> = ({
  open,
  onOpenChange,
  libraryType,
  selectedFileIds,
  onSelectionChange,
  files
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [localSelectedIds, setLocalSelectedIds] = useState<string[]>(selectedFileIds);

  useEffect(() => {
    if (open) {
      setLocalSelectedIds(selectedFileIds);
      setSearchQuery('');
    }
  }, [open, selectedFileIds]);

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggle = (fileId: string) => {
    setLocalSelectedIds(prev =>
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleSelectAll = () => {
    if (localSelectedIds.length === filteredFiles.length) {
      setLocalSelectedIds([]);
    } else {
      setLocalSelectedIds(filteredFiles.map(f => f.id));
    }
  };

  const handleConfirm = () => {
    onSelectionChange(localSelectedIds);
    onOpenChange(false);
  };

  const getLibraryTitle = () => {
    return libraryType === 'imitation' ? '仿写库文件选择' : '素材库文件选择';
  };

  const getLibraryDescription = () => {
    return libraryType === 'imitation' 
      ? '选择要参考的仿写风格示例文件'
      : '选择要使用的写作素材文件';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{getLibraryTitle()}</DialogTitle>
          <DialogDescription>{getLibraryDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 min-h-0 flex flex-col">
          {/* 搜索和全选 */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索文件名..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
            >
              {localSelectedIds.length === filteredFiles.length ? '取消全选' : '全选'}
            </Button>
          </div>

          {/* 文件列表 */}
          <ScrollArea className="flex-1 border rounded-md">
            {filteredFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  {files.length === 0 ? '暂无文件' : '没有匹配的文件'}
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {filteredFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => handleToggle(file.id)}
                  >
                    <Checkbox
                      checked={localSelectedIds.includes(file.id)}
                      onCheckedChange={() => handleToggle(file.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                        <Label className="font-medium cursor-pointer truncate">
                          {file.name}
                        </Label>
                      </div>
                      {file.createdAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          创建于 {new Date(file.createdAt).toLocaleString('zh-CN')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* 已选数量 */}
          <div className="text-sm text-muted-foreground">
            已选择 <span className="font-medium text-foreground">{localSelectedIds.length}</span> 个文件
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleConfirm}>
            确认选择
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LibraryFileMultiSelector;
