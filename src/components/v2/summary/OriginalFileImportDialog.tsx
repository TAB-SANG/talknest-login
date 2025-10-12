import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

interface Novel {
  id: string;
  title: string;
  chapters?: Array<{ id: string; title: string; content: string }>;
}

interface OriginalFileImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (novelName: string, chapterName: string, content: string) => void;
}

export const OriginalFileImportDialog: React.FC<OriginalFileImportDialogProps> = ({
  open,
  onOpenChange,
  onImport
}) => {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [selectedNovel, setSelectedNovel] = useState<Novel | null>(null);
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set());
  const [localFiles, setLocalFiles] = useState<Array<{ name: string; content: string }>>([]);
  const [newNovelName, setNewNovelName] = useState('');

  useEffect(() => {
    if (open) {
      loadNovels();
      setSelectedChapters(new Set());
      setLocalFiles([]);
    }
  }, [open]);

  const loadNovels = () => {
    try {
      const stored = localStorage.getItem('novels');
      if (stored) {
        const novelsData = JSON.parse(stored);
        setNovels(novelsData);
      }
    } catch (error) {
      console.error('加载小说失败:', error);
      toast.error('加载小说失败');
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray: Array<{ name: string; content: string }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        try {
          const content = await file.text();
          fileArray.push({
            name: file.name.replace('.txt', ''),
            content
          });
        } catch (error) {
          console.error(`读取文件 ${file.name} 失败:`, error);
          toast.error(`读取文件 ${file.name} 失败`);
        }
      }
    }

    setLocalFiles(fileArray);
    if (fileArray.length > 0) {
      toast.success(`已选择 ${fileArray.length} 个文件`);
    }
  };

  const handleChapterToggle = (chapterId: string) => {
    const newSelected = new Set(selectedChapters);
    if (newSelected.has(chapterId)) {
      newSelected.delete(chapterId);
    } else {
      newSelected.add(chapterId);
    }
    setSelectedChapters(newSelected);
  };

  const handleImportNovelChapters = () => {
    if (!selectedNovel || selectedChapters.size === 0) {
      toast.error('请选择小说章节');
      return;
    }

    selectedChapters.forEach(chapterId => {
      const chapter = selectedNovel.chapters?.find(c => c.id === chapterId);
      if (chapter) {
        onImport(selectedNovel.title, chapter.title, chapter.content);
      }
    });

    toast.success(`已导入 ${selectedChapters.size} 个章节`);
    onOpenChange(false);
  };

  const handleImportLocalFiles = () => {
    if (localFiles.length === 0) {
      toast.error('请选择文件');
      return;
    }

    if (!newNovelName.trim()) {
      toast.error('请输入小说名称');
      return;
    }

    localFiles.forEach(file => {
      onImport(newNovelName.trim(), file.name, file.content);
    });

    toast.success(`已导入 ${localFiles.length} 个文件`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>导入原文件（摘要）</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="novel" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="novel">从小说导入</TabsTrigger>
            <TabsTrigger value="local">本地文件导入</TabsTrigger>
          </TabsList>

          <TabsContent value="novel" className="space-y-4">
            <div className="space-y-3">
              <Label>选择小说</Label>
              <ScrollArea className="h-[200px] border rounded-lg p-3">
                {novels.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>暂无小说</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {novels.map(novel => (
                      <div
                        key={novel.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedNovel?.id === novel.id ? 'bg-primary/10 border-primary' : 'hover:bg-muted/50'
                        }`}
                        onClick={() => {
                          setSelectedNovel(novel);
                          setSelectedChapters(new Set());
                        }}
                      >
                        <div className="font-medium">{novel.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {novel.chapters?.length || 0} 章
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>

            {selectedNovel && selectedNovel.chapters && (
              <div className="space-y-3">
                <Label>选择章节</Label>
                <ScrollArea className="h-[200px] border rounded-lg p-3">
                  <div className="space-y-2">
                    {selectedNovel.chapters.map(chapter => (
                      <div
                        key={chapter.id}
                        className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded"
                      >
                        <Checkbox
                          id={chapter.id}
                          checked={selectedChapters.has(chapter.id)}
                          onCheckedChange={() => handleChapterToggle(chapter.id)}
                        />
                        <label
                          htmlFor={chapter.id}
                          className="flex-1 text-sm cursor-pointer"
                        >
                          {chapter.title}
                        </label>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                取消
              </Button>
              <Button
                onClick={handleImportNovelChapters}
                disabled={!selectedNovel || selectedChapters.size === 0}
              >
                导入 {selectedChapters.size > 0 && `(${selectedChapters.size})`}
              </Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="local" className="space-y-4">
            <div className="space-y-3">
              <Label>小说名称</Label>
              <Input
                placeholder="输入小说名称"
                value={newNovelName}
                onChange={e => setNewNovelName(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label>选择文件</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <input
                  type="file"
                  accept=".txt"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="text-sm text-muted-foreground mb-2">
                    点击选择 TXT 文件或拖拽到此处
                  </div>
                  <Button type="button" variant="outline" size="sm" asChild>
                    <span>选择文件</span>
                  </Button>
                </label>
              </div>

              {localFiles.length > 0 && (
                <ScrollArea className="h-[200px] border rounded-lg p-3">
                  <div className="space-y-2">
                    {localFiles.map((file, index) => (
                      <div key={index} className="p-2 bg-muted rounded text-sm">
                        <div className="font-medium">{file.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {(file.content.length / 1024).toFixed(2)} KB
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                取消
              </Button>
              <Button
                onClick={handleImportLocalFiles}
                disabled={localFiles.length === 0 || !newNovelName.trim()}
              >
                导入 {localFiles.length > 0 && `(${localFiles.length})`}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
