
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, Save, HelpCircle, RefreshCw, FileUp, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useNovelState } from '@/hooks/useNovelState';
import { Checkbox } from '@/components/ui/checkbox';

const Settings = () => {
  const navigate = useNavigate();
  const { settings, updateSettings, isLoading } = useSettings();
  const { novels } = useNovelState();
  
  const [tagsPrompt, setTagsPrompt] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [summaryPrompt, setSummaryPrompt] = useState('');
  
  const [tagsContext, setTagsContext] = useState('');
  const [writingContext, setWritingContext] = useState('');
  const [summaryContext, setSummaryContext] = useState('');

  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importType, setImportType] = useState<'tagsContext' | 'writingContext' | 'summaryContext' | null>(null);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<{id: string, type: string}[]>([]);

  useEffect(() => {
    if (settings) {
      setTagsPrompt(settings.tagsPrompt || '');
      setWritingPrompt(settings.writingPrompt || '');
      setSummaryPrompt(settings.summaryPrompt || '');
      setTagsContext(settings.tagsContext || '');
      setWritingContext(settings.writingContext || '');
      setSummaryContext(settings.summaryContext || '');
    }
  }, [settings]);

  const handleGoBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/');
  };

  const handleSaveSettings = async () => {
    try {
      await updateSettings({
        tagsPrompt,
        writingPrompt,
        summaryPrompt,
        tagsContext,
        writingContext,
        summaryContext,
      });
      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        setTagsPrompt('你是一个标签维度专家。请根据用户提供的作品类型和主题，从知识库中选择16-22个最适合的标签维度。这些标签将用于指导小说写作。请确保标签覆盖多个方面且相互配合。');
        break;
      case 'writingPrompt':
        setWritingPrompt('你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。');
        break;
      case 'summaryPrompt':
        setSummaryPrompt('你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。');
        break;
      case 'tagsContext':
        setTagsContext('');
        break;
      case 'writingContext':
        setWritingContext('');
        break;
      case 'summaryContext':
        setSummaryContext('');
        break;
      default:
        break;
    }
  };

  const openImportDialog = (type: 'tagsContext' | 'writingContext' | 'summaryContext') => {
    setImportType(type);
    setImportDialogOpen(true);
    setSelectedNovelId(null);
    setSelectedItems([]);
  };

  const handleImportContent = () => {
    if (!selectedNovelId || !importType || selectedItems.length === 0) return;
    
    const novel = novels.find(n => n.id === selectedNovelId);
    if (!novel) return;

    let contentsToImport: string[] = [];
    
    selectedItems.forEach(item => {
      if (item.type === 'summary') {
        if (novel.summary) {
          contentsToImport.push(novel.summary);
        }
      } else if (item.type === 'chapter') {
        const chapter = novel.chapters.find(c => c.id === item.id);
        if (chapter && chapter.content) {
          contentsToImport.push(chapter.content);
        }
      }
    });

    // 合并所有选定的内容
    const combinedContent = contentsToImport.join('\n\n---\n\n');

    if (combinedContent) {
      switch (importType) {
        case 'tagsContext':
          setTagsContext(prevContext => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent
          );
          break;
        case 'writingContext':
          setWritingContext(prevContext => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent
          );
          break;
        case 'summaryContext':
          setSummaryContext(prevContext => 
            prevContext ? `${prevContext}\n\n---\n\n${combinedContent}` : combinedContent
          );
          break;
      }

      setImportDialogOpen(false);
      toast.success(`已导入 ${selectedItems.length} 个内容项`);
    }
  };

  const handleItemSelection = (id: string, type: string) => {
    setSelectedItems(prev => {
      const existingItem = prev.find(item => item.id === id && item.type === type);
      
      if (existingItem) {
        // 如果已存在，则移除（取消选择）
        return prev.filter(item => !(item.id === id && item.type === type));
      } else {
        // 如果不存在，则添加（选择）
        return [...prev, { id, type }];
      }
    });
  };

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center p-4 border-b">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleGoBack}
          className="mr-2"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-purple-600">设置库</h1>
      </header>

      <div className="max-w-screen-lg mx-auto p-4">
        <Tabs defaultValue="prompt" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="prompt">AI前缀提示词</TabsTrigger>
            <TabsTrigger value="context">上下文环境</TabsTrigger>
          </TabsList>
          
          <TabsContent value="prompt" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  标签维度 AI 提示词
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="ml-2" 
                    onClick={() => resetToDefault('tagsPrompt')}
                    title="恢复默认设置"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  此提示词用于指导 AI 生成标签维度，这些标签将用于写作提示
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="输入标签维度 AI 的提示词..."
                  value={tagsPrompt}
                  onChange={(e) => setTagsPrompt(e.target.value)}
                  className="min-h-[150px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  写作 AI 提示词
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="ml-2" 
                    onClick={() => resetToDefault('writingPrompt')}
                    title="恢复默认设置"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  此提示词用于指导 AI 根据最新章节和摘要生成小说内容
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="输入写作 AI 的提示词..."
                  value={writingPrompt}
                  onChange={(e) => setWritingPrompt(e.target.value)}
                  className="min-h-[150px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  摘要 AI 提示词
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="ml-2" 
                    onClick={() => resetToDefault('summaryPrompt')}
                    title="恢复默认设置"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  此提示词用于指导 AI 根据小说内容生成摘要
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="输入摘要 AI 的提示词..."
                  value={summaryPrompt}
                  onChange={(e) => setSummaryPrompt(e.target.value)}
                  className="min-h-[150px]"
                />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="context" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  标签维度 AI 上下文环境
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="ml-2" 
                    onClick={() => resetToDefault('tagsContext')}
                    title="恢复默认设置"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  此上下文环境将作为标签维度 AI 的知识来源
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col space-y-2">
                  <Textarea
                    placeholder="输入标签维度 AI 的上下文环境..."
                    value={tagsContext}
                    onChange={(e) => setTagsContext(e.target.value)}
                    className="min-h-[200px]"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => openImportDialog('tagsContext')}
                    className="self-end"
                  >
                    <FileUp className="mr-2 h-4 w-4" />
                    导入小说内容
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  写作 AI 上下文环境
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="ml-2" 
                    onClick={() => resetToDefault('writingContext')}
                    title="恢复默认设置"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  此上下文环境将作为写作 AI 的知识来源
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col space-y-2">
                  <Textarea
                    placeholder="输入写作 AI 的上下文环境..."
                    value={writingContext}
                    onChange={(e) => setWritingContext(e.target.value)}
                    className="min-h-[200px]"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => openImportDialog('writingContext')}
                    className="self-end"
                  >
                    <FileUp className="mr-2 h-4 w-4" />
                    导入小说内容
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  摘要 AI 上下文环境
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="ml-2" 
                    onClick={() => resetToDefault('summaryContext')}
                    title="恢复默认设置"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  此上下文环境将作为摘要 AI 的知识来源
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col space-y-2">
                  <Textarea
                    placeholder="输入摘要 AI 的上下文环境..."
                    value={summaryContext}
                    onChange={(e) => setSummaryContext(e.target.value)}
                    className="min-h-[200px]"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => openImportDialog('summaryContext')}
                    className="self-end"
                  >
                    <FileUp className="mr-2 h-4 w-4" />
                    导入小说内容
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end mt-6">
          <Button 
            onClick={handleSaveSettings} 
            disabled={isLoading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isLoading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                保存中...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                保存设置
              </>
            )}
          </Button>
        </div>
      </div>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>导入小说内容</DialogTitle>
            <DialogDescription>
              选择一个小说，然后勾选要导入的章节和摘要
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="novel" className="text-right">
                选择小说
              </label>
              <select
                id="novel"
                className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedNovelId || ''}
                onChange={(e) => {
                  setSelectedNovelId(e.target.value);
                  setSelectedItems([]);
                }}
              >
                <option value="">-- 请选择小说 --</option>
                {novels.map(novel => (
                  <option key={novel.id} value={novel.id}>{novel.title}</option>
                ))}
              </select>
            </div>
            
            {selectedNovelId && (
              <div className="space-y-4">
                <div className="font-medium">选择章节和摘要</div>
                <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
                  <div className="flex items-center space-x-2 py-2 border-b">
                    <Checkbox 
                      id="summary" 
                      checked={isItemSelected("summary", "summary")}
                      onCheckedChange={() => handleItemSelection("summary", "summary")}
                    />
                    <label 
                      htmlFor="summary" 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                    >
                      摘要
                    </label>
                  </div>
                  
                  {novels
                    .find(n => n.id === selectedNovelId)
                    ?.chapters.map((chapter, index) => (
                      <div key={chapter.id} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
                        <Checkbox 
                          id={chapter.id} 
                          checked={isItemSelected(chapter.id, "chapter")}
                          onCheckedChange={() => handleItemSelection(chapter.id, "chapter")}
                        />
                        <label 
                          htmlFor={chapter.id} 
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                        >
                          第{index + 1}章: {chapter.title || `无标题章节 ${index + 1}`}
                        </label>
                      </div>
                    ))}
                </div>
                <div className="text-sm text-muted-foreground">
                  已选择 {selectedItems.length} 个内容项
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
              取消
            </Button>
            <Button 
              onClick={handleImportContent}
              disabled={!selectedNovelId || selectedItems.length === 0}
            >
              导入选中内容
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;
