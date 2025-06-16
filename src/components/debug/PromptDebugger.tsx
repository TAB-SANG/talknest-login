
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, RotateCcw, Save, ExternalLink } from 'lucide-react';
import { usePromptDebugger, PromptConfig } from '@/hooks/usePromptDebugger';
import { toast } from 'sonner';

const PromptDebugger: React.FC = () => {
  const { prompts, updatePrompt, resetPrompt, resetAllPrompts } = usePromptDebugger();
  const [selectedPrompt, setSelectedPrompt] = useState<PromptConfig | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleEditPrompt = (prompt: PromptConfig) => {
    setSelectedPrompt(prompt);
    setEditValue(prompt.currentValue || prompt.defaultValue);
  };

  const handleSavePrompt = () => {
    if (selectedPrompt) {
      updatePrompt(selectedPrompt.id, editValue);
      toast.success(`已保存 "${selectedPrompt.name}" 的提示词`);
      setSelectedPrompt(null);
    }
  };

  const handleResetPrompt = (prompt: PromptConfig) => {
    resetPrompt(prompt.id);
    toast.success(`已重置 "${prompt.name}" 为默认值`);
  };

  const handleCopyLocation = (location: string) => {
    navigator.clipboard.writeText(location);
    toast.success('代码位置已复制到剪贴板');
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      writing: 'bg-purple-100 text-purple-800',
      chat: 'bg-blue-100 text-blue-800',
      tags: 'bg-green-100 text-green-800',
      summary: 'bg-orange-100 text-orange-800',
      outline: 'bg-pink-100 text-pink-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const groupedPrompts = prompts.reduce((acc, prompt) => {
    if (!acc[prompt.category]) {
      acc[prompt.category] = [];
    }
    acc[prompt.category].push(prompt);
    return acc;
  }, {} as Record<string, PromptConfig[]>);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          className="w-full justify-start hover:bg-purple-50 dark:hover:bg-purple-900/20 group transition-all button-3d"
        >
          <Code2 className="mr-2 h-4 w-4 group-hover:text-purple-600 transition-colors" />
          <span>调试提示词</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-5xl h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            AI提示词调试器
            <Badge variant="outline" className="ml-2">
              {prompts.length} 个提示词
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-4 h-full">
          {/* 左侧：提示词列表 */}
          <div className="w-1/2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">提示词列表</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={resetAllPrompts}
                className="text-red-600 hover:text-red-700"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                全部重置
              </Button>
            </div>

            <Tabs defaultValue="writing" className="h-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="writing">写作</TabsTrigger>
                <TabsTrigger value="chat">聊天</TabsTrigger>
                <TabsTrigger value="tags">标签</TabsTrigger>
                <TabsTrigger value="summary">摘要</TabsTrigger>
                <TabsTrigger value="outline">大纲</TabsTrigger>
              </TabsList>

              {Object.entries(groupedPrompts).map(([category, categoryPrompts]) => (
                <TabsContent key={category} value={category} className="h-full">
                  <ScrollArea className="h-[50vh]">
                    <div className="space-y-3">
                      {categoryPrompts.map((prompt) => (
                        <Card key={prompt.id} className="hover:shadow-md transition-shadow">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm flex items-center justify-between">
                              {prompt.name}
                              <Badge className={getCategoryColor(prompt.category)}>
                                {prompt.category}
                              </Badge>
                            </CardTitle>
                            <p className="text-xs text-muted-foreground">
                              {prompt.description}
                            </p>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCopyLocation(prompt.location)}
                                className="text-xs"
                              >
                                <ExternalLink className="h-3 w-3 mr-1" />
                                代码位置
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleEditPrompt(prompt)}
                              >
                                编辑
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleResetPrompt(prompt)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <RotateCcw className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="text-xs bg-gray-50 p-2 rounded">
                              <span className="text-muted-foreground">位置: </span>
                              <code>{prompt.location}</code>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* 右侧：编辑器 */}
          <div className="w-1/2">
            {selectedPrompt ? (
              <div className="h-full flex flex-col">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-2">编辑提示词</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={getCategoryColor(selectedPrompt.category)}>
                      {selectedPrompt.category}
                    </Badge>
                    <span className="text-sm font-medium">{selectedPrompt.name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedPrompt.description}
                  </p>
                </div>

                <div className="flex-1 flex flex-col">
                  <Textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="flex-1 min-h-[300px] font-mono text-sm"
                    placeholder="编辑提示词内容..."
                  />
                  
                  <div className="flex gap-2 mt-4">
                    <Button onClick={handleSavePrompt}>
                      <Save className="h-4 w-4 mr-2" />
                      保存
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setEditValue(selectedPrompt.defaultValue)}
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      恢复默认
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setSelectedPrompt(null)}
                    >
                      取消
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <Code2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">
                    选择一个提示词进行编辑
                  </h3>
                  <p className="text-sm text-gray-500">
                    点击左侧列表中的"编辑"按钮开始修改提示词
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PromptDebugger;
