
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
import { Loader2, Check, ArrowRight, Edit } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useChapterOutlineGeneration } from '@/hooks/outline/useChapterOutlineGeneration';
import ChapterOutlineDialog from './ChapterOutlineDialog';
import ContextSelector from '@/components/common/ContextSelector';
import { toast } from 'sonner';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

interface EnhancedGenerationDialogProps {
  isOpen: boolean;
  isGenerating: boolean;
  generatedOutline: string;
  onGenerate: (prompt: string, contexts?: ContextItem[]) => Promise<void>;
  onClose: () => void;
  onSaveOutline: (title: string, content: string) => Promise<boolean | void>;
}

const EnhancedGenerationDialog: React.FC<EnhancedGenerationDialogProps> = ({
  isOpen,
  isGenerating,
  generatedOutline,
  onGenerate,
  onClose,
  onSaveOutline
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [outlineTitle, setOutlineTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('prompt');
  const [generationTime, setGenerationTime] = useState<string>('');
  const [isNameRequired, setIsNameRequired] = useState(false);
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);

  // 章纲生成相关状态
  const {
    isGenerating: isChapterGenerating,
    isDialogOpen: isChapterDialogOpen,
    currentFile: chapterFile,
    generatedChapters,
    openDialog: openChapterDialog,
    generateChapters,
    continueGeneration,
    closeDialog: closeChapterDialog,
    saveChapterFile
  } = useChapterOutlineGeneration();

  // 重置状态的函数
  const resetState = () => {
    setOutlineTitle('');
    setGenerationTime('');
    setIsNameRequired(false);
    setSelectedContexts([]);
  };

  // 当对话框关闭时重置状态
  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    if (!customPrompt.trim()) {
      return;
    }
    // 设置生成时间
    setGenerationTime(new Date().toLocaleString('zh-CN'));
    await onGenerate(customPrompt, selectedContexts);
  };

  // 监听生成完成事件
  React.useEffect(() => {
    const handleGenerationComplete = (event: CustomEvent) => {
      if (event.detail?.outline) {
        setActiveTab('result');
        setIsNameRequired(true); // 强制要求改名
      }
    };

    window.addEventListener('outline-generation-complete', handleGenerationComplete as EventListener);
    
    return () => {
      window.removeEventListener('outline-generation-complete', handleGenerationComplete as EventListener);
    };
  }, []);

  const handleSave = async () => {
    if (!generatedOutline) {
      return;
    }
    
    if (!outlineTitle.trim()) {
      toast.error('请输入大纲名称');
      return;
    }
    
    setIsSaving(true);
    try {
      const success = await onSaveOutline(outlineTitle, generatedOutline);
      if (success !== false) {
        toast.success('大纲保存成功');
        setIsNameRequired(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  // 生成章纲
  const handleGenerateChapters = () => {
    if (!generatedOutline) {
      return;
    }
    
    if (!outlineTitle.trim()) {
      toast.error('请先为大纲命名');
      return;
    }
    
    openChapterDialog(generatedOutline, outlineTitle);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>大纲生成</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="prompt">输入提示</TabsTrigger>
            <TabsTrigger value="result" disabled={!generatedOutline && !isGenerating}>生成结果</TabsTrigger>
          </TabsList>
          
          <TabsContent value="prompt" className="space-y-4">
            {/* 上下文选择区域 */}
            <ContextSelector
              onContextChange={setSelectedContexts}
              selectedContexts={selectedContexts}
            />
            
            <div className="space-y-2">
              <Label htmlFor="customPrompt">大纲要求</Label>
              <Textarea
                id="customPrompt"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="描述你希望生成的大纲类型、风格和要求..."
                rows={4}
                className="min-h-[120px]"
              />
            </div>
            
            <DialogFooter>
              <Button 
                onClick={handleGenerate} 
                disabled={isGenerating || !customPrompt.trim()}
              >
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-4 w-4" />
                )}
                生成大纲
              </Button>
            </DialogFooter>
          </TabsContent>
          
          <TabsContent value="result" className="space-y-4">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-center text-muted-foreground">
                  正在生成大纲，请稍候...
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="outlineTitle">大纲名称</Label>
                    <span className="text-red-500 text-sm">*必填</span>
                    {isNameRequired && (
                      <div className="flex items-center gap-1 text-orange-600 text-sm">
                        <Edit className="h-3 w-3" />
                        <span>请为生成的大纲命名</span>
                      </div>
                    )}
                  </div>
                  <Input
                    id="outlineTitle"
                    value={outlineTitle}
                    onChange={(e) => setOutlineTitle(e.target.value)}
                    placeholder="请输入大纲名称（必填）"
                    className={isNameRequired && !outlineTitle.trim() ? "border-red-300 focus:border-red-500" : ""}
                  />
                  {generationTime && (
                    <div className="text-xs text-muted-foreground">
                      生成时间: {generationTime}
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="generatedOutline">生成的大纲</Label>
                  <ScrollArea className="h-[300px] border rounded-md p-4">
                    <div className="whitespace-pre-wrap">
                      {generatedOutline || "大纲生成失败，请重试。"}
                    </div>
                  </ScrollArea>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setActiveTab('prompt')}>
                    返回编辑
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={handleGenerateChapters} 
                    disabled={!generatedOutline || !outlineTitle.trim()}
                  >
                    <ArrowRight className="mr-2 h-4 w-4" />
                    生成章纲
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    disabled={!generatedOutline || isSaving || !outlineTitle.trim()}
                  >
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    保存大纲
                  </Button>
                </DialogFooter>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
      
      {/* 章纲生成对话框 */}
      <ChapterOutlineDialog
        isOpen={isChapterDialogOpen}
        isGenerating={isChapterGenerating}
        currentFile={chapterFile}
        generatedChapters={generatedChapters}
        onGenerate={generateChapters}
        onContinueGeneration={continueGeneration}
        onClose={closeChapterDialog}
        onSave={saveChapterFile}
        sourceOutline={generatedOutline}
      />
    </Dialog>
  );
};

export default EnhancedGenerationDialog;
