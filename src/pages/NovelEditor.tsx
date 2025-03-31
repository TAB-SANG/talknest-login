
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, BookOpen, PlusCircle, RefreshCcw, Tag, FileText } from 'lucide-react';
import { toast } from 'sonner';

const NovelEditor = () => {
  const navigate = useNavigate();
  const { 
    novels, 
    currentNovel, 
    createNovel, 
    addChapter, 
    updateChapter,
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAi();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [tagPrompt, setTagPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('editor');

  const handleCreateNovel = async () => {
    if (!title) {
      toast.error('请输入小说标题');
      return;
    }

    await createNovel(title, description);
    toast.success('小说创建成功');
    setTitle('');
    setDescription('');
  };

  const handleSaveChapter = async () => {
    if (!currentNovel) {
      toast.error('请先选择或创建一部小说');
      return;
    }

    if (!chapterTitle) {
      toast.error('请输入章节标题');
      return;
    }

    if (!chapterContent) {
      toast.error('请输入章节内容');
      return;
    }

    await addChapter(currentNovel.id, chapterTitle, chapterContent);
    toast.success('章节保存成功');
    
    // Generate summary automatically after adding a chapter
    try {
      await generateSummary(currentNovel.id);
    } catch (error) {
      console.error('Error generating summary:', error);
    }
    
    // Reset chapter fields
    setChapterTitle('');
    setChapterContent('');
  };

  const handleGenerateContent = async () => {
    if (!currentNovel) {
      toast.error('请先选择或创建一部小说');
      return;
    }

    if (!writingPrompt) {
      toast.error('请输入写作提示');
      return;
    }

    try {
      const generatedContent = await generateNextChapter(currentNovel.id, writingPrompt);
      setChapterContent(generatedContent);
      toast.success('内容已生成');
    } catch (error) {
      console.error('Error generating content:', error);
      toast.error('生成内容失败');
    }
  };

  const handleGenerateTags = async () => {
    if (!tagPrompt) {
      toast.error('请输入标签提示');
      return;
    }

    try {
      const tags = await generateTagDimensions(tagPrompt);
      toast.success(`已生成 ${tags.length} 个标签维度`);
      
      // Update the writing prompt with the tags
      const tagsText = tags.join('，');
      setWritingPrompt(prev => 
        prev ? `${prev}，标签维度：${tagsText}` : `标签维度：${tagsText}`
      );
      
      // Switch to editor tab
      setActiveTab('editor');
    } catch (error) {
      console.error('Error generating tags:', error);
      toast.error('生成标签维度失败');
    }
  };

  const handleGenerateSummary = async () => {
    if (!currentNovel) {
      toast.error('请先选择或创建一部小说');
      return;
    }

    try {
      await generateSummary(currentNovel.id);
      toast.success('摘要已更新');
    } catch (error) {
      console.error('Error generating summary:', error);
      toast.error('生成摘要失败');
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">小说创作助手</h1>
        <Button variant="outline" onClick={() => navigate('/profile')}>
          个人中心
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column - Novel List */}
        <div className="md:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>我的小说</CardTitle>
              <CardDescription>创建或选择一部小说进行编辑</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Input 
                    placeholder="小说标题" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                  />
                  <Textarea 
                    placeholder="小说简介（选填）" 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                  />
                  <Button 
                    onClick={handleCreateNovel} 
                    className="w-full"
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> 创建新小说
                  </Button>
                </div>

                <Separator />

                <ScrollArea className="h-[300px]">
                  <div className="space-y-2">
                    {novels.map((novel) => (
                      <Card
                        key={novel.id}
                        className={`cursor-pointer transition-colors ${
                          currentNovel?.id === novel.id ? 'bg-primary/10' : ''
                        }`}
                        onClick={() => {
                          if (useAi().selectNovel) {
                            useAi().selectNovel(novel.id);
                          }
                        }}
                      >
                        <CardContent className="p-3">
                          <div className="font-medium">{novel.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {novel.chapters.length} 章 · {new Date(novel.updatedAt).toLocaleDateString()}
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    {novels.length === 0 && (
                      <div className="text-center py-4 text-muted-foreground">
                        暂无小说，请创建您的第一部小说
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle and Right Columns */}
        <div className="md:col-span-2">
          {!currentNovel ? (
            <Card className="h-full flex flex-col justify-center items-center p-6">
              <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">选择或创建一部小说</h3>
              <p className="text-muted-foreground text-center max-w-md">
                在左侧创建一部新小说，或从列表中选择一部现有的小说进行编辑。
              </p>
            </Card>
          ) : (
            <Card className="h-full">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{currentNovel.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {currentNovel.chapters.length} 章节 · 最后更新: {new Date(currentNovel.updatedAt).toLocaleString()}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid grid-cols-3 mb-4">
                    <TabsTrigger value="editor">编辑器</TabsTrigger>
                    <TabsTrigger value="summary">摘要</TabsTrigger>
                    <TabsTrigger value="tags">标签维度</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="editor" className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          placeholder="章节标题"
                          value={chapterTitle}
                          onChange={(e) => setChapterTitle(e.target.value)}
                        />
                        <Button onClick={handleSaveChapter}>保存章节</Button>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">章节内容</label>
                        <div className="relative">
                          <Textarea
                            placeholder="输入或生成章节内容..."
                            value={chapterContent}
                            onChange={(e) => setChapterContent(e.target.value)}
                            className="min-h-[300px]"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">写作提示</label>
                        <div className="flex gap-2">
                          <Textarea
                            placeholder="输入写作提示，帮助AI生成内容..."
                            value={writingPrompt}
                            onChange={(e) => setWritingPrompt(e.target.value)}
                            className="min-h-[80px]"
                          />
                          <Button 
                            className="self-end"
                            onClick={handleGenerateContent}
                            disabled={isWritingProcessing}
                          >
                            {isWritingProcessing ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>

                    {currentNovel.chapters.length > 0 && (
                      <div className="space-y-2 pt-4 border-t">
                        <h3 className="font-medium">章节列表</h3>
                        <ScrollArea className="h-[200px]">
                          <div className="space-y-2">
                            {currentNovel.chapters.map((chapter, index) => (
                              <div 
                                key={chapter.id}
                                className="p-2 border rounded-md cursor-pointer hover:bg-muted"
                                onClick={() => {
                                  setChapterTitle(chapter.title);
                                  setChapterContent(chapter.content);
                                }}
                              >
                                <div className="font-medium">第{index + 1}章：{chapter.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  {new Date(chapter.createdAt).toLocaleString()}
                                </div>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="summary">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium">故事摘要</h3>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleGenerateSummary}
                          disabled={isSummaryProcessing}
                        >
                          {isSummaryProcessing ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <RefreshCcw className="mr-2 h-4 w-4" />
                          )}
                          更新摘要
                        </Button>
                      </div>
                      
                      <ScrollArea className="h-[400px] border rounded-md p-4">
                        {currentNovel.summary ? (
                          <div className="whitespace-pre-wrap">
                            {currentNovel.summary}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            {isSummaryProcessing ? (
                              <div className="flex flex-col items-center">
                                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                                <p>正在生成摘要...</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center">
                                <p>暂无摘要</p>
                                <Button 
                                  variant="link" 
                                  onClick={handleGenerateSummary}
                                >
                                  点击生成摘要
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </ScrollArea>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="tags">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">标签生成提示</label>
                        <div className="flex gap-2">
                          <Textarea
                            placeholder="输入提示生成标签维度，例如：'科幻小说关于太空探索和人工智能'"
                            value={tagPrompt}
                            onChange={(e) => setTagPrompt(e.target.value)}
                            className="min-h-[80px]"
                          />
                          <Button 
                            className="self-end"
                            onClick={handleGenerateTags}
                            disabled={isTagsProcessing}
                          >
                            {isTagsProcessing ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Tag className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      {currentNovel.tags && currentNovel.tags.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="font-medium">当前标签维度</h3>
                          <div className="flex flex-wrap gap-2">
                            {currentNovel.tags.map((tag, index) => (
                              <Badge key={index} variant="secondary">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="p-4 bg-muted rounded-md">
                        <h3 className="font-medium mb-2">标签维度使用说明</h3>
                        <p className="text-sm text-muted-foreground">
                          标签维度可以帮助指导AI生成更符合您期望的内容。输入描述您想要创作的故事类型、风格或主题的提示，系统将生成相关标签维度。
                          这些标签将自动添加到写作提示中，帮助AI更好地理解您的创作意图。
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default NovelEditor;
