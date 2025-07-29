
import React, { useState } from 'react';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Check, ArrowRight } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useChapterOutlineGeneration } from '@/hooks/outline/useChapterOutlineGeneration';
import ChapterOutlineDialog from './ChapterOutlineDialog';

interface EnhancedGenerationDialogProps {
  isOpen: boolean;
  isGenerating: boolean;
  generatedOutline: string;
  onGenerate: (prompt: string) => Promise<void>;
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

  const handleGenerate = async () => {
    if (!customPrompt.trim()) {
      return;
    }
    await onGenerate(customPrompt);
    // 生成完成后会通过事件自动切换到结果页
  };

  // 监听生成完成事件
  React.useEffect(() => {
    const handleGenerationComplete = (event: CustomEvent) => {
      if (event.detail?.outline) {
        setActiveTab('result');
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
      setOutlineTitle(`大纲-${new Date().toLocaleString('zh-CN', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`);
    }
    
    setIsSaving(true);
    try {
      await onSaveOutline(outlineTitle, generatedOutline);
    } finally {
      setIsSaving(false);
    }
  };

  // 生成章纲
  const handleGenerateChapters = () => {
    if (!generatedOutline) {
      return;
    }
    
    const outlineName = outlineTitle || `大纲-${new Date().toLocaleString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;
    
    openChapterDialog(generatedOutline, outlineName);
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
            <div className="space-y-2">
              <Label htmlFor="customPrompt">大纲要求</Label>
              <Textarea
                id="customPrompt"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="描述你希望生成的大纲类型、风格和要求..."
                rows={6}
                className="min-h-[200px]"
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
                <div className="space-y-2">
                  <Label htmlFor="outlineTitle">大纲标题</Label>
                  <Input
                    id="outlineTitle"
                    value={outlineTitle}
                    onChange={(e) => setOutlineTitle(e.target.value)}
                    placeholder="输入大纲标题"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="generatedOutline">生成的大纲</Label>
                  <ScrollArea className="h-[350px] border rounded-md p-4">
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
                    disabled={!generatedOutline}
                  >
                    <ArrowRight className="mr-2 h-4 w-4" />
                    生成章纲
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    disabled={!generatedOutline || isSaving}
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
