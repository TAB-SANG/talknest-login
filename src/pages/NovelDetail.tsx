
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useNovel } from '@/contexts/NovelContext';
import { format } from 'date-fns';
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useAuth } from '@/hooks/useAuth';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import AiFunctionTipDialog from '@/components/ai/AiFunctionTipDialog';

const NovelDetail = () => {
  const { novelId } = useParams<{ novelId: string }>();
  const navigate = useNavigate();
  const { novels, addChapter, deleteNovel } = useNovel();
  const { user } = useAuth();
  
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [isChapterLoading, setIsChapterLoading] = useState(false);
  const [chapterPrompt, setChapterPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();

  console.log('NovelDetail渲染 - novelId:', novelId);
  console.log('NovelDetail渲染 - novels数量:', novels.length);
  console.log('NovelDetail渲染 - novels列表:', novels.map(n => ({ id: n.id, title: n.title })));

  // 直接从novels中找到当前小说
  const novel = novels.find(n => n.id === novelId);
  
  console.log('找到的小说:', novel);

  useEffect(() => {
    console.log('NovelDetail useEffect - novelId变化:', novelId);
    console.log('NovelDetail useEffect - 当前novels:', novels);
  }, [novelId, novels]);

  const handleBackToNovels = () => {
    navigate('/novel-editor');
  };

  const handleChapterTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setChapterTitle(e.target.value);
  };

  const handleChapterContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setChapterContent(e.target.value);
  };

  const handleChapterPromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setChapterPrompt(e.target.value);
  };

  const handleAddChapter = async () => {
    if (!novel) return;

    if (!chapterTitle.trim() || !chapterContent.trim()) {
      toast.error('章节标题和内容不能为空');
      return;
    }

    setIsSaving(true);

    try {
      await addChapter(novel.id, chapterTitle, chapterContent);
      setChapterTitle('');
      setChapterContent('');
      toast.success('章节添加成功');
    } catch (error) {
      console.error('添加章节失败:', error);
      toast.error('添加章节失败');
    } finally {
      setIsSaving(false);
    }
  };

  const generateSummary = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (showTip('summary')) {
      return;
    }

    if (!novel) return;
    setIsSummaryLoading(true);
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/summary-ai`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          novelId: novel.id,
          userId: user.id
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.summary) {
        toast.success('摘要生成成功');
      } else {
        toast.error('摘要生成失败');
      }
    } catch (error) {
      console.error('生成摘要失败:', error);
      toast.error('生成摘要失败');
    } finally {
      setIsSummaryLoading(false);
    }
  };

  const generateNextChapter = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!chapterPrompt.trim()) {
      toast.warning('请输入写作提示');
      return;
    }

    if (showTip('writing')) {
      return;
    }

    if (!novel) return;
    setIsChapterLoading(true);
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: chapterPrompt,
          summary: novel.summary,
          lastChapter: novel.chapters.length > 0 ? novel.chapters[novel.chapters.length - 1].content : '',
          userId: user.id
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.content) {
        setChapterContent(data.content);
        toast.success('章节内容生成成功');
      } else {
        toast.error('章节内容生成失败');
      }
    } catch (error) {
      console.error('生成章节内容失败:', error);
      toast.error('生成章节内容失败');
    } finally {
      setIsChapterLoading(false);
    }
  };

  const handleDeleteNovel = async () => {
    if (!novel) return;

    setIsDeleting(true);

    try {
      await deleteNovel(novel.id);
      toast.success('小说删除成功');
      navigate('/novel-editor');
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
    } finally {
      setIsDeleting(false);
    }
  };

  // 如果还在加载或没有小说数据，显示加载状态
  if (novels.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <div className="text-gray-500 mb-4">正在加载小说数据...</div>
          <Button onClick={handleBackToNovels}>返回小说库</Button>
        </div>
      </div>
    );
  }

  // 如果找不到小说，显示错误信息
  if (!novel) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-gray-500 mb-4">找不到指定的小说</div>
          <div className="text-sm text-gray-400 mb-4">
            小说ID: {novelId}<br/>
            可用小说数量: {novels.length}
          </div>
          <Button onClick={handleBackToNovels}>返回小说库</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto p-4">
        <Button variant="ghost" onClick={handleBackToNovels} className="mb-4">
          返回小说库
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：小说库 - 章节列表 */}
          <Card>
            <CardHeader>
              <CardTitle>{novel.title} - 章节列表</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-2">
                  <div className="text-sm font-medium">
                    创建时间: {format(new Date(novel.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                  </div>
                  <div className="text-sm font-medium">
                    更新时间: {format(new Date(novel.updatedAt), 'yyyy-MM-dd HH:mm:ss')}
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="text-sm font-medium">写作提示</div>
                  <Textarea
                    placeholder="在此输入写作提示，例如：写一段主角在森林中迷路的场景。"
                    className="min-h-[80px] resize-none"
                    value={chapterPrompt}
                    onChange={handleChapterPromptChange}
                  />
                  <Button onClick={generateNextChapter} disabled={isChapterLoading}>
                    {isChapterLoading ? '生成中...' : '生成下一章节'}
                  </Button>
                </div>

                <div className="grid gap-2">
                  <div className="text-sm font-medium">章节标题</div>
                  <Input
                    type="text"
                    placeholder="章节标题"
                    value={chapterTitle}
                    onChange={handleChapterTitleChange}
                  />
                </div>

                <div className="grid gap-2">
                  <div className="text-sm font-medium">章节内容</div>
                  <Textarea
                    placeholder="章节内容"
                    className="min-h-[100px] resize-none"
                    value={chapterContent}
                    onChange={handleChapterContentChange}
                  />
                </div>

                <Button onClick={handleAddChapter} disabled={isSaving}>
                  {isSaving ? '保存中...' : '添加章节'}
                </Button>

                <div className="grid gap-2">
                  <div className="text-sm font-medium">章节列表</div>
                  <ScrollArea className="h-[200px] w-full rounded-md border">
                    {novel.chapters && novel.chapters.length > 0 ? (
                      <div className="p-2">
                        {novel.chapters.map((chapter, index) => (
                          <div key={chapter.id} className="mb-2">
                            <div className="text-sm font-medium">
                              {index + 1}. {chapter.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {chapter.content.substring(0, 50)}...
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-2">
                        <div className="text-sm text-gray-500">
                          暂无章节
                        </div>
                      </div>
                    )}
                  </ScrollArea>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={isDeleting}>
                      {isDeleting ? '删除中...' : '删除小说'}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>确定删除小说吗？</AlertDialogTitle>
                      <AlertDialogDescription>
                        此操作不可撤销，请谨慎操作。
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>
                        取消
                      </AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteNovel}>
                        确定
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>

          {/* 右侧：摘要AI */}
          <Card>
            <CardHeader>
              <CardTitle>摘要AI</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-2">
                  <div className="text-sm font-medium">当前摘要</div>
                  <Textarea
                    value={novel.summary || ''}
                    className="min-h-[200px] resize-none"
                    readOnly
                    placeholder="暂无摘要，点击下方按钮生成摘要"
                  />
                  <Button onClick={generateSummary} disabled={isSummaryLoading}>
                    {isSummaryLoading ? '生成中...' : '生成摘要'}
                  </Button>
                </div>

                <div className="grid gap-2">
                  <div className="text-sm font-medium">摘要说明</div>
                  <div className="text-sm text-gray-600 bg-gray-50 rounded p-3">
                    摘要AI会根据已有的章节内容自动生成小说摘要，帮助您更好地把握故事脉络和人物发展。摘要将作为写作AI的参考，确保后续章节的连贯性。
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <AiFunctionTipDialog
        open={currentTip.isOpen}
        onOpenChange={closeTip}
        functionName={getFunctionName(currentTip.functionType)}
      />
    </>
  );
};

export default NovelDetail;
