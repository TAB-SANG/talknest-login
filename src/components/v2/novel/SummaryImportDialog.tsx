import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BookOpen, ChevronDown, ChevronRight, Download, X, Upload, Plus, FileText } from 'lucide-react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

interface ImportedFile {
  id: string;
  name: string;
  content: string;
  size: number;
}

interface LocalNovel {
  id: string;
  title: string;
}

interface SummaryImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (content: string, sourceNote: string) => void;
}

export const SummaryImportDialog: React.FC<SummaryImportDialogProps> = ({
  open,
  onOpenChange,
  onImport
}) => {
  const [novels, setNovels] = useState<LocalNovel[]>([]);
  const [importedFiles, setImportedFiles] = useState<ImportedFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [selectedNovelId, setSelectedNovelId] = useState<string>('');
  const [newNovelTitle, setNewNovelTitle] = useState('');
  const [showCreateNovel, setShowCreateNovel] = useState(false);
  const [loading, setLoading] = useState(false);

  // 加载小说列表
  const loadNovels = () => {
    try {
      const stored = localStorage.getItem('novels');
      if (stored) {
        const novelsData: Novel[] = JSON.parse(stored);
        const localNovels: LocalNovel[] = novelsData.map(novel => ({
          id: novel.id,
          title: novel.title
        }));
        setNovels(localNovels);
      }
    } catch (error) {
      console.error('加载小说失败:', error);
      toast.error('加载小说失败');
    }
  };

  // 处理文件选择
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newFiles: ImportedFile[] = [];
    
    Array.from(files).forEach((file) => {
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          const importedFile: ImportedFile = {
            id: `file_${Date.now()}_${Math.random()}`,
            name: file.name,
            content: content,
            size: file.size
          };
          newFiles.push(importedFile);
          setImportedFiles(prev => [...prev, importedFile]);
        };
        reader.readAsText(file);
      } else {
        toast.error(`文件 ${file.name} 不是txt格式，已跳过`);
      }
    });
  };

  // 切换文件选择
  const toggleFileSelection = (fileId: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  // 创建新小说
  const handleCreateNovel = () => {
    if (!newNovelTitle.trim()) {
      toast.error('请输入小说标题');
      return;
    }

    const newNovelId = `novel_${Date.now()}`;
    const newNovel: LocalNovel = {
      id: newNovelId,
      title: newNovelTitle.trim()
    };

    setNovels(prev => [...prev, newNovel]);
    setSelectedNovelId(newNovelId);
    setNewNovelTitle('');
    setShowCreateNovel(false);
    toast.success('小说创建成功');
  };

  // 处理导入
  const handleImport = () => {
    if (selectedFiles.length === 0) {
      toast.error('请选择要导入的文件');
      return;
    }

    if (!selectedNovelId) {
      toast.error('请选择归属小说');
      return;
    }

    const targetNovel = novels.find(n => n.id === selectedNovelId);
    if (!targetNovel) {
      toast.error('选择的小说不存在');
      return;
    }

    // 构建导入内容
    let importContent = `《${targetNovel.title}》\n\n`;
    let sourceNotes: string[] = [];
    
    selectedFiles.forEach((fileId) => {
      const file = importedFiles.find(f => f.id === fileId);
      if (file) {
        importContent += `${file.name}\n\n${file.content}\n\n---\n\n`;
        sourceNotes.push(file.name);
      }
    });

    const sourceNote = sourceNotes.join(' + ');
    
    onImport(importContent.trim(), `来源：《${targetNovel.title}》- ${sourceNote}`);
    toast.success('导入成功');
    onOpenChange(false);
  };

  // 清空文件
  const clearFiles = () => {
    setImportedFiles([]);
    setSelectedFiles([]);
  };

  useEffect(() => {
    if (open) {
      loadNovels();
      setImportedFiles([]);
      setSelectedFiles([]);
      setSelectedNovelId('');
      setNewNovelTitle('');
      setShowCreateNovel(false);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            导入本地文件
          </DialogTitle>
        </DialogHeader>

        {/* 文件选择区域 */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="file-input" className="text-sm font-medium">
              选择TXT文件
            </Label>
            <Input
              id="file-input"
              type="file"
              accept=".txt,text/plain"
              multiple
              onChange={handleFileSelect}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              支持多个txt文件，文件将作为所选小说的章节导入
            </p>
          </div>

          {/* 已选择文件列表 */}
          {importedFiles.length > 0 && (
            <div className="border rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium">已选择文件</Label>
                <Button variant="outline" size="sm" onClick={clearFiles}>
                  <X className="w-4 h-4 mr-1" />
                  清空
                </Button>
              </div>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {importedFiles.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center gap-3 p-2 rounded border transition-colors cursor-pointer ${
                      selectedFiles.includes(file.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-muted hover:bg-muted/50'
                    }`}
                    onClick={() => toggleFileSelection(file.id)}
                  >
                    <Checkbox
                      checked={selectedFiles.includes(file.id)}
                      onChange={() => {}}
                      className="pointer-events-none"
                    />
                    <FileText className="w-4 h-4 text-primary" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{file.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 选择归属小说 */}
          {importedFiles.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">选择归属小说</Label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <select
                    value={selectedNovelId}
                    onChange={(e) => setSelectedNovelId(e.target.value)}
                    className="w-full p-2 border rounded-md text-sm"
                  >
                    <option value="">请选择小说</option>
                    {novels.map((novel) => (
                      <option key={novel.id} value={novel.id}>
                        {novel.title}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowCreateNovel(!showCreateNovel)}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  新建小说
                </Button>
              </div>

              {/* 新建小说表单 */}
              {showCreateNovel && (
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="输入新小说标题"
                    value={newNovelTitle}
                    onChange={(e) => setNewNovelTitle(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleCreateNovel} size="sm">
                    创建
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowCreateNovel(false)}
                  >
                    取消
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 底部操作按钮 */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {selectedFiles.length > 0 && (
              <Badge variant="secondary">
                已选择 {selectedFiles.length} 个文件
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button 
              onClick={handleImport}
              disabled={selectedFiles.length === 0 || !selectedNovelId}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              导入文件
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};