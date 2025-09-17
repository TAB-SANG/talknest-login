import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sparkles, Copy, Save, Bot, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import QuickActionPanel from '@/components/polish/QuickActionPanel';
import RequirementManager from '@/components/polish/RequirementManager';
import { usePolishRequirements } from '@/hooks/usePolishRequirements';
interface PolishDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  originalContent: string;
  onSaveContent: (content: string) => void;
}
export const PolishDialog: React.FC<PolishDialogProps> = ({
  open,
  onOpenChange,
  originalContent,
  onSaveContent
}) => {
  const [polishRequirement, setPolishRequirement] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [polishedContent, setPolishedContent] = useState('');
  const [activeTab, setActiveTab] = useState('prompt');
  const [showRequirementManager, setShowRequirementManager] = useState(false);
  
  const { user } = useAuth();
  const {
    requirements,
    addRequirement,
    removeRequirement,
    moveRequirement,
    toggleRequirement,
    clearAllRequirements,
    buildCombinedPrompt,
    getRequirementStats
  } = usePolishRequirements();

  // 润色处理
  const handlePolish = async () => {
    if (!polishRequirement.trim() && requirements.filter(req => req.isActive).length === 0) {
      toast.error('请输入润色要求或添加需求');
      return;
    }
    if (!user?.id) {
      toast.error('请先登录');
      return;
    }
    setIsProcessing(true);
    setActiveTab('result');

    // 构建最终提示词
    const finalPrompt = buildCombinedPrompt(polishRequirement);

    try {
      const { data, error } = await supabase.functions.invoke('runse_ai', {
        body: {
          content: originalContent,
          requirements: finalPrompt,
          userId: user.id
        }
      });
      
      if (error) {
        throw new Error(error.message);
      }

      if (data.polishedContent) {
        setPolishedContent(data.polishedContent);
        toast.success('润色完成');
        setPolishRequirement('');
      } else {
        throw new Error('润色结果为空');
      }
    } catch (error) {
      console.error('润色失败:', error);
      toast.error('润色失败: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  // 复制内容
  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('已复制到剪贴板');
    } catch (error) {
      toast.error('复制失败');
    }
  };

  // 保存为章节内容
  const handleSaveContent = (content: string) => {
    onSaveContent(content);
    toast.success('内容已保存');
    onOpenChange(false);
  };

  // 快捷操作处理
  const handleQuickAction = (actionName: string, hiddenPrompt: string) => {
    setPolishRequirement(actionName);
    // 将隐藏的提示词添加到需求管理器
    addRequirement(hiddenPrompt);
  };
  return <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            AI 润色
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-1 min-h-0">
          {/* 主要内容区域 */}
          <div className="flex-1 flex flex-col">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <TabsList className="mx-6 mt-4 w-fit">
                <TabsTrigger value="prompt">润色设置</TabsTrigger>
                <TabsTrigger value="result">润色结果</TabsTrigger>
              </TabsList>

              <TabsContent value="prompt" className="flex-1 min-h-0 p-6">
                <div className="space-y-4">
                  <Textarea
                    placeholder="输入你的润色要求..."
                    value={polishRequirement}
                    onChange={(e) => setPolishRequirement(e.target.value)}
                    className="min-h-[100px]"
                  />
                  <Button 
                    onClick={handlePolish} 
                    disabled={isProcessing}
                    className="w-full"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isProcessing ? '润色中...' : '开始润色'}
                  </Button>
                </div>
              </TabsContent>

              

              <TabsContent value="result" className="flex-1 min-h-0 p-0">
                <div className="h-full flex flex-col">
                  <ScrollArea className="flex-1">
                    <div className="pt-4 px-6 pb-6">
                      {isProcessing ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                            <Bot className="h-4 w-4" />
                            润色后：
                          </div>
                          <div className="bg-gray-100 border border-gray-200 rounded-lg p-6 w-full animate-pulse">
                            <div className="text-sm text-gray-600">
                              正在润色中...
                            </div>
                          </div>
                        </div>
                      ) : polishedContent ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                            <Bot className="h-4 w-4" />
                            润色后：
                          </div>
                          <div className="bg-purple-600 text-white rounded-lg p-6 w-full relative">
                            <div className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                              {polishedContent}
                            </div>
                            <div className="absolute top-4 right-4 flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0 hover:bg-purple-500" 
                                onClick={() => copyToClipboard(polishedContent)} 
                                title="复制内容"
                              >
                                <Copy className="h-3 w-3 text-white/70" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0 hover:bg-purple-500" 
                                onClick={() => handleSaveContent(polishedContent)} 
                                title="保存到本章"
                              >
                                <Save className="h-3 w-3 text-white/70" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground py-12">
                          <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>开始润色后，结果将在这里显示</p>
                          <p className="text-sm mt-2">请在"润色设置"中配置要求并开始润色</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* 右侧边栏 - 仅在润色设置界面显示 */}
          {activeTab === 'prompt' && <div className="w-80 border-l bg-gray-50/50 flex flex-col">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">辅助工具</h3>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setShowRequirementManager(!showRequirementManager)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                  {/* 快捷操作面板 */}
                  <QuickActionPanel onSelectAction={handleQuickAction} />

                  <Separator />

                  {/* 需求管理器 */}
                  <RequirementManager 
                    requirements={requirements} 
                    onAddRequirement={addRequirement} 
                    onRemoveRequirement={removeRequirement}
                    onMoveRequirement={moveRequirement}
                    onToggleRequirement={toggleRequirement} 
                    onClearAll={clearAllRequirements}
                  />
                </div>
              </ScrollArea>
            </div>}
        </div>
      </DialogContent>
    </Dialog>;
};