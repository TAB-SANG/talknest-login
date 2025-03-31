
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, BookOpen, PlusCircle, RefreshCcw, Tag, FileText, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    novels, 
    currentNovel, 
    addChapter, 
    updateChapter,
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing,
    selectNovel
  } = useAi();

  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [tagPrompt, setTagPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('editor');

  // 确保选择正确的小说
  useEffect(() => {
    if (id && selectNovel) {
      selectNovel(id);
    }
  }, [id, selectNovel]);

  // 如果没有找到小说，返回小说库
  useEffect(() => {
    if (novels.length > 0 && id && !novels.find(novel => novel.id === id)) {
      toast.error('未找到指定小说');
      navigate('/novel-editor');
    }
  }, [novels, id, navigate]);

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

    try {
      await addChapter(currentNovel.id, chapterTitle, chapterContent);
      toast.success('章节保存成功');
      
      // 自动生成摘要
      try {
        await generateSummary(currentNovel.id);
      } catch (error) {
        console.error('生成摘要失败:', error);
      }
      
      // 重置章节字段
      setChapterTitle('');
      setChapterContent('');
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败');
    }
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
      console.error('生成内容失败:', error);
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
      
      // 更新写作提示
      const tagsText = tags.join('，');
      setWritingPrompt(prev => 
        prev ? `${prev}，标签维度：${tagsText}` : `标签维度：${tagsText}`
      );
      
      // 切换到编辑器标签
      setActiveTab('editor');
    } catch (error) {
      console.error('生成标签维度失败:', error);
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
      console.error('生成摘要失败:', error);
      toast.error('生成摘要失败');
    }
  };

  if (!currentNovel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p>正在加载小说数据...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* 头部导航 */}
      <header className="flex items-center p-4 border-b">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/novel-editor')}
          className="mr-2"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-purple-600">{currentNovel.title}</h1>
      </header>

      <div className="max-w-screen-xl mx-auto p-4">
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
                <Button onClick={handleSaveChapter} className="bg-purple-600 hover:bg-purple-700">保存章节</Button>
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
                    className="self-end bg-purple-600 hover:bg-purple-700"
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
                    className="self-end bg-purple-600 hover:bg-purple-700"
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
      </div>
    </div>
  );
};

export default NovelDetail;
