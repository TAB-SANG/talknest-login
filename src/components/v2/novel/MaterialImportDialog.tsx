import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, FileText, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

interface MaterialImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (files: { name: string; content: string; chapterName: string }[]) => void;
}

interface FileData {
  name: string;
  content: string;
  chapterName: string;
}

export const MaterialImportDialog: React.FC<MaterialImportDialogProps> = ({
  open,
  onOpenChange,
  onImport
}) => {
  const [selectedFiles, setSelectedFiles] = useState<FileData[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const fileDataArray: FileData[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // 检查文件类型
      if (!file.name.toLowerCase().endsWith('.txt')) {
        toast.error(`${file.name} 不是txt文件，已跳过`);
        continue;
      }

      try {
        const content = await readFileAsText(file);
        const baseName = file.name.replace(/\.txt$/i, '');
        
        fileDataArray.push({
          name: file.name,
          content,
          chapterName: baseName // 默认使用文件名作为章节名
        });
      } catch (error) {
        toast.error(`读取文件 ${file.name} 失败`);
        console.error('文件读取失败:', error);
      }
    }

    setSelectedFiles(prev => [...prev, ...fileDataArray]);
    
    // 重置input
    event.target.value = '';
  };

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === 'string') {
          resolve(result);
        } else {
          reject(new Error('文件读取结果不是字符串'));
        }
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsText(file, 'UTF-8');
    });
  };

  const updateChapterName = (index: number, chapterName: string) => {
    setSelectedFiles(prev => prev.map((file, i) => 
      i === index ? { ...file, chapterName } : file
    ));
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleImport = async () => {
    if (selectedFiles.length === 0) {
      toast.error('请选择要导入的文件');
      return;
    }

    // 检查章节名是否都已填写
    const emptyChapterNames = selectedFiles.filter(file => !file.chapterName.trim());
    if (emptyChapterNames.length > 0) {
      toast.error('请为所有文件设置章节名');
      return;
    }

    setIsUploading(true);
    try {
      onImport(selectedFiles);
      toast.success(`成功导入 ${selectedFiles.length} 个文件`);
      setSelectedFiles([]);
      onOpenChange(false);
    } catch (error) {
      toast.error('导入失败');
      console.error('导入失败:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFiles([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            导入素材文件
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-hidden">
          {/* 文件选择区域 */}
          <div className="space-y-2">
            <Label htmlFor="file-input">选择TXT文件</Label>
            <div className="flex gap-2">
              <Input
                id="file-input"
                type="file"
                accept=".txt"
                multiple
                onChange={handleFileSelect}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={selectedFiles.length === 0}
              >
                清空
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              支持选择多个TXT文件，每个文件将作为一个章节导入
            </p>
          </div>

          {/* 已选择的文件列表 */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2 flex-1 overflow-hidden">
              <Label>已选择的文件 ({selectedFiles.length})</Label>
              <div className="border rounded-lg overflow-hidden">
                <div className="max-h-60 overflow-y-auto p-3 space-y-3">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {file.content.length} 字符
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="space-y-1">
                        <Label htmlFor={`chapter-${index}`} className="text-xs">
                          章节名称
                        </Label>
                        <Input
                          id={`chapter-${index}`}
                          value={file.chapterName}
                          onChange={(e) => updateChapterName(index, e.target.value)}
                          placeholder="输入章节名称"
                          className="h-8"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedFiles.length === 0 && (
            <div className="text-center py-8 space-y-4">
              <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-medium mb-2">选择要导入的文件</h3>
                <p className="text-sm text-muted-foreground">
                  选择一个或多个TXT文件开始导入
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isUploading}
          >
            取消
          </Button>
          <Button
            onClick={handleImport}
            disabled={selectedFiles.length === 0 || isUploading}
          >
            {isUploading ? '导入中...' : `导入 ${selectedFiles.length} 个文件`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};