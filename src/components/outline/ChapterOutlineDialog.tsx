
import React, { useState, useEffect } from 'react';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Plus, Save, ArrowRight, Edit } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChapterOutlineFile, ChapterOutline } from '@/types/outline';
import { toast } from 'sonner';

interface ChapterOutlineDialogProps {
  isOpen: boolean;
  isGenerating: boolean;
  currentFile: ChapterOutlineFile | null;
  generatedChapters: ChapterOutline[];
  onGenerate: (sourceOutline: string, continueBatch?: boolean) => Promise<void>;
  onContinueGeneration: () => Promise<void>;
  onClose: () => void;
  onSave: (fileName: string) => Promise<boolean>;
  sourceOutline: string;
}

const ChapterOutlineDialog: React.FC<ChapterOutlineDialogProps> = ({
  isOpen,
  isGenerating,
  currentFile,
  generatedChapters,
  onGenerate,
  onContinueGeneration,
  onClose,
  onSave,
  sourceOutline
}) => {
  const [fileName, setFileName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [generationTime, setGenerationTime] = useState<string>('');
  const [isNameRequired, setIsNameRequired] = useState(false);

  // 重置状态的函数
  const resetState = () => {
    setFileName('');
    setGenerationTime('');
    setIsNameRequired(false);
  };

  // 当对话框关闭时重置状态
  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen]);

  // 当文件名发生变化时，自动更新input值
  React.useEffect(() => {
    if (currentFile?.name && !fileName && !isNameRequired) {
      setFileName(currentFile.name);
    }
  }, [currentFile?.name, fileName, isNameRequired]);

  const handleInitialGenerate = async () => {
    if (!fileName.trim()) {
      toast.error('请输入章纲文件名称');
      return;
    }
    
    // 设置生成时间
    setGenerationTime(new Date().toLocaleString('zh-CN'));
    setIsNameRequired(true); // 强制要求改名
    await onGenerate(sourceOutline, false);
  };

  const handleContinueGenerate = async () => {
    await onContinueGeneration();
  };

  const handleSave = async () => {
    if (!fileName.trim()) {
      toast.error('请输入章纲文件名称');
      return;
    }
    
    setIsSaving(true);
    try {
      const success = await onSave(fileName);
      if (success) {
        toast.success('章纲保存成功');
        setIsNameRequired(false);
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const hasChapters = currentFile && currentFile.chapters.length > 0;
  const canContinue = hasChapters && !isGenerating;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            章纲生成
            {currentFile && (
              <span className="text-sm text-muted-foreground ml-2">
                ({currentFile.totalChapters} 章节)
              </span>
            )}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 flex-1">
          {!hasChapters ? (
            // 初始生成界面
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                <p>将基于当前大纲生成详细的章节纲要，每次生成10章，每章约200字。</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="fileName">章纲文件名</Label>
                  <span className="text-red-500 text-sm">*必填</span>
                </div>
                <Input
                  id="fileName"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="请输入章纲文件名称（必填）"
                  className={!fileName.trim() ? "border-red-300 focus:border-red-500" : ""}
                />
              </div>

              <div className="flex justify-center">
                <Button 
                  onClick={handleInitialGenerate} 
                  disabled={isGenerating || !fileName.trim()}
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      正在生成第1-10章...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      开始生成章纲
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            // 显示已生成的章纲
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-3 flex-1 mr-4">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="fileName">章纲文件名</Label>
                    <span className="text-red-500 text-sm">*必填</span>
                    {isNameRequired && (
                      <div className="flex items-center gap-1 text-orange-600 text-sm">
                        <Edit className="h-3 w-3" />
                        <span>请为生成的章纲命名</span>
                      </div>
                    )}
                  </div>
                  <Input
                    id="fileName"
                    value={fileName || currentFile?.name || ''}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="请输入章纲文件名称（必填）"
                    className={isNameRequired && !fileName.trim() ? "border-red-300 focus:border-red-500" : ""}
                  />
                  {generationTime && (
                    <div className="text-xs text-muted-foreground">
                      生成时间: {generationTime}
                    </div>
                  )}
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">
                    已生成 {currentFile?.totalChapters || 0} 章
                  </div>
                  <Button 
                    onClick={handleContinueGenerate} 
                    disabled={!canContinue}
                    variant="outline"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        生成中...
                      </>
                    ) : (
                      <>
                        <ArrowRight className="mr-2 h-4 w-4" />
                        继续生成下10章
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {currentFile?.chapters.map((chapter, index) => (
                    <Card key={chapter.id} className="relative">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">
                          第{chapter.chapterNumber}章 {chapter.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {chapter.content}
                        </p>
                        <div className="text-xs text-muted-foreground mt-2">
                          字数: {chapter.content.length}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {isGenerating && (
                    <Card className="border-dashed">
                      <CardContent className="flex items-center justify-center py-8">
                        <div className="text-center">
                          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            正在生成第{currentFile ? currentFile.totalChapters + 1 : 1}-{currentFile ? currentFile.totalChapters + 10 : 10}章...
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            关闭
          </Button>
          {hasChapters && (
            <Button 
              onClick={handleSave} 
              disabled={!fileName.trim() || isSaving}
            >
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              保存章纲
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ChapterOutlineDialog;
