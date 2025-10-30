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
import UniversalContextSelector, { ContextType } from './UniversalContextSelector';
import { toast } from 'sonner';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

export type LibraryType = 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation';

export interface RecommendedContext {
  type: string;
  side?: 'left' | 'right';
  hint?: string;
}

export interface GenerationConfig {
  outlineWordCount?: number;
  chapterCount?: number;
  materialWordCount?: number;
  imitationWordsPerChapter?: number;
  imitationTotalChapters?: number;
}

interface UniversalGenerationDialogProps {
  isOpen: boolean;
  isGenerating: boolean;
  generatedContent: string;
  onGenerate: (prompt: string, contexts?: ContextItem[], config?: GenerationConfig) => Promise<void>;
  onClose: () => void;
  onSaveContent: (title: string, content: string) => Promise<boolean | void>;
  libraryType: LibraryType;
  availableContextTypes: ContextType[];
  recommendedContexts?: RecommendedContext[];
}

const getDialogConfig = (libraryType: LibraryType) => {
  const configs = {
    outline: {
      title: '大纲生成',
      generateButtonText: '生成大纲',
      saveButtonText: '保存大纲',
      titlePlaceholder: '请输入大纲名称（必填）',
      promptPlaceholder: '描述你希望生成的大纲类型、风格和要求...',
      requirementLabel: '大纲要求',
      resultLabel: '生成的大纲',
      saveSuccessMessage: '大纲保存成功',
      titleRequiredMessage: '请输入大纲名称',
      namePromptMessage: '请为生成的大纲命名'
    },
    detailed: {
      title: '细纲生成',
      generateButtonText: '生成细纲',
      saveButtonText: '保存细纲',
      titlePlaceholder: '请输入细纲名称（必填）',
      promptPlaceholder: '描述你希望生成的细纲类型、风格和要求...',
      requirementLabel: '细纲要求',
      resultLabel: '生成的细纲',
      saveSuccessMessage: '细纲保存成功',
      titleRequiredMessage: '请输入细纲名称',
      namePromptMessage: '请为生成的细纲命名'
    },
    chapter: {
      title: '章纲生成',
      generateButtonText: '生成章纲',
      saveButtonText: '保存章纲',
      titlePlaceholder: '请输入章纲名称（必填）',
      promptPlaceholder: '描述你希望生成的章纲类型、风格和要求...',
      requirementLabel: '章纲要求',
      resultLabel: '生成的章纲',
      saveSuccessMessage: '章纲保存成功',
      titleRequiredMessage: '请输入章纲名称',
      namePromptMessage: '请为生成的章纲命名'
    },
    material: {
      title: '素材生成',
      generateButtonText: '生成素材',
      saveButtonText: '保存素材',
      titlePlaceholder: '请输入素材名称（必填）',
      promptPlaceholder: '描述你希望生成的素材类型、内容和要求...',
      requirementLabel: '素材要求',
      resultLabel: '生成的素材',
      saveSuccessMessage: '素材保存成功',
      titleRequiredMessage: '请输入素材名称',
      namePromptMessage: '请为生成的素材命名'
    },
    summary: {
      title: '摘要生成',
      generateButtonText: '生成摘要',
      saveButtonText: '保存摘要',
      titlePlaceholder: '请输入摘要名称（必填）',
      promptPlaceholder: '请选择要总结的小说和章节，然后描述摘要的风格和要求...',
      requirementLabel: '摘要要求',
      resultLabel: '生成的摘要',
      saveSuccessMessage: '摘要保存成功',
      titleRequiredMessage: '请输入摘要名称',
      namePromptMessage: '请为生成的摘要命名'
    },
    imitation: {
      title: '仿写生成',
      generateButtonText: '生成仿写',
      saveButtonText: '保存仿写',
      titlePlaceholder: '请输入仿写名称（必填）',
      promptPlaceholder: '描述你希望生成的仿写风格、类型和要求...',
      requirementLabel: '仿写要求',
      resultLabel: '生成的仿写',
      saveSuccessMessage: '仿写保存成功',
      titleRequiredMessage: '请输入仿写名称',
      namePromptMessage: '请为生成的仿写命名'
    }
  };
  
  return configs[libraryType];
};

const UniversalGenerationDialog: React.FC<UniversalGenerationDialogProps> = ({
  isOpen,
  isGenerating,
  generatedContent,
  onGenerate,
  onClose,
  onSaveContent,
  libraryType,
  availableContextTypes,
  recommendedContexts
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [contentTitle, setContentTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('prompt');
  const [generationTime, setGenerationTime] = useState<string>('');
  const [isNameRequired, setIsNameRequired] = useState(false);
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);
  const [generationConfig, setGenerationConfig] = useState<GenerationConfig>({});

  const config = getDialogConfig(libraryType);

  // 重置状态的函数
  const resetState = () => {
    setContentTitle('');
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
    await onGenerate(customPrompt, selectedContexts, generationConfig);
  };

  // 监听生成完成事件
  React.useEffect(() => {
    const handleGenerationComplete = (event: CustomEvent) => {
      if (event.detail?.outline || event.detail?.content) {
        setActiveTab('result');
        setIsNameRequired(true); // 强制要求改名
      }
    };

    const eventName = `${libraryType}-generation-complete`;
    window.addEventListener(eventName, handleGenerationComplete as EventListener);
    
    return () => {
      window.removeEventListener(eventName, handleGenerationComplete as EventListener);
    };
  }, [libraryType]);

  const handleSave = async () => {
    if (!generatedContent) {
      return;
    }
    
    if (!contentTitle.trim()) {
      toast.error(config.titleRequiredMessage);
      return;
    }
    
    setIsSaving(true);
    try {
      const success = await onSaveContent(contentTitle, generatedContent);
      if (success !== false) {
        toast.success(config.saveSuccessMessage);
        setIsNameRequired(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[1200px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{config.title}</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="prompt">输入提示</TabsTrigger>
            <TabsTrigger value="result" disabled={!generatedContent && !isGenerating}>生成结果</TabsTrigger>
          </TabsList>
          
          <TabsContent value="prompt" className="space-y-4">
            {/* 上下文选择区域 */}
            <div className="h-[500px]">
              <UniversalContextSelector
              onContextChange={setSelectedContexts}
              selectedContexts={selectedContexts}
              availableTypes={availableContextTypes}
              libraryType={libraryType}
              recommendedContexts={recommendedContexts as any}
                config={generationConfig}
                onConfigChange={setGenerationConfig}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="customPrompt">{config.requirementLabel}</Label>
              <Textarea
                id="customPrompt"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder={config.promptPlaceholder}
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
                {config.generateButtonText}
              </Button>
            </DialogFooter>
          </TabsContent>
          
          <TabsContent value="result" className="space-y-4">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-center text-muted-foreground">
                  正在生成{libraryType === 'outline' ? '大纲' : libraryType === 'detailed' ? '细纲' : libraryType === 'chapter' ? '章纲' : libraryType === 'material' ? '素材' : libraryType === 'summary' ? '摘要' : '仿写'}，请稍候...
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="contentTitle">{libraryType === 'outline' ? '大纲' : libraryType === 'detailed' ? '细纲' : libraryType === 'chapter' ? '章纲' : libraryType === 'material' ? '素材' : libraryType === 'summary' ? '摘要' : '仿写'}名称</Label>
                    <span className="text-red-500 text-sm">*必填</span>
                    {isNameRequired && (
                      <div className="flex items-center gap-1 text-orange-600 text-sm">
                        <Edit className="h-3 w-3" />
                        <span>{config.namePromptMessage}</span>
                      </div>
                    )}
                  </div>
                  <Input
                    id="contentTitle"
                    value={contentTitle}
                    onChange={(e) => setContentTitle(e.target.value)}
                    placeholder={config.titlePlaceholder}
                    className={isNameRequired && !contentTitle.trim() ? "border-red-300 focus:border-red-500" : ""}
                  />
                  {generationTime && (
                    <div className="text-xs text-muted-foreground">
                      生成时间: {generationTime}
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="generatedContent">{config.resultLabel}</Label>
                  <ScrollArea className="h-[300px] border rounded-md p-4">
                    <div className="whitespace-pre-wrap">
                      {generatedContent || `${libraryType === 'outline' ? '大纲' : libraryType === 'detailed' ? '细纲' : libraryType === 'chapter' ? '章纲' : libraryType === 'material' ? '素材' : libraryType === 'summary' ? '摘要' : '仿写'}生成失败，请重试。`}
                    </div>
                  </ScrollArea>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setActiveTab('prompt')}>
                    返回编辑
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    disabled={!generatedContent || isSaving || !contentTitle.trim()}
                  >
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    {config.saveButtonText}
                  </Button>
                </DialogFooter>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default UniversalGenerationDialog;