import React, { useState, useEffect, useCallback } from 'react';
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

interface Chapter {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const NovelDetail = () => {
  const { novelId } = useParams<{ novelId: string }>();
  const navigate = useNavigate();
  const { novels, addChapter, deleteNovel, selectNovel } = useNovel();
  const { user } = useAuth();
  const [novel, setNovel] = useState(novels.find(n => n.id === novelId) || null);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [isChapterLoading, setIsChapterLoading] = useState(false);
  const [chapterPrompt, setChapterPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();

  // 改进的小说数据获取和验证逻辑
  useEffect(() => {
    console.log('=== NovelDetail 数据检查 ===');
    console.log('URL中的novelId:', novelId);
    console.log('可用小说数量:', novels.length);
    console.log('可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    if (!novelId) {
      console.error('URL中没有提供novelId');
      toast.error('小说ID无效');
      navigate('/novel-editor');
      return;
    }

    // 查找小说
    const foundNovel = novels.find(n => n.id === novelId);
    console.log('查找到的小说:', foundNovel ? foundNovel.title : '未找到');
    
    if (!foundNovel) {
      console.error('找不到指定的小说:', novelId);
      
      // 检查是否是因为数据还没有加载完成
      if (novels.length === 0) {
        console.log('小说列表为空，可能还在加载中...');
        // 稍微延迟检查，给数据加载一些时间
        const timer = setTimeout(() => {
          const retryNovel = novels.find(n => n.id === novelId);
          if (!retryNovel) {
            console.error('重试后仍找不到小说，跳转回小说库');
            toast.error('找不到指定的小说，请重新选择');
            navigate('/novel-editor');
          } else {
            console.log('重试成功找到小说:', retryNovel.title);
            setNovel(retryNovel);
            selectNovel(novelId);
          }
        }, 1000);
        
        return () => clearTimeout(timer);
      } else {
        // 小说列表不为空但找不到指定小说
        toast.error('找不到指定的小说，请重新选择');
        navigate('/novel-editor');
        return;
      }
    }
    
    // 找到小说，设置状态
    setNovel(foundNovel);
    selectNovel(novelId);
    console.log('成功设置小说:', foundNovel.title);
    
    console.log('=== NovelDetail 数据检查完成 ===');
  }, [novelId, novels.length, navigate, selectNovel]);

  // 监听novels变化，更新当前小说数据
  useEffect(() => {
    if (novelId && novels.length > 0) {
      const updatedNovel = novels.find(n => n.id === novelId);
      if (updatedNovel) {
        setNovel(updatedNovel);
        console.log('更新小说数据:', updatedNovel.title);
      }
    }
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

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('summary')) {
      return;
    }

    if (!novel) return;
    setIsSummaryLoading(true);
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/summary-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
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
        // 直接更新本地状态
        setNovel(prev => prev ? { ...prev, summary: data.summary, updatedAt: new Date() } : null);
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

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('writing')) {
      return;
    }

    if (!novel) return;
    setIsChapterLoading(true);
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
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

  // 改进的加载状态显示
  if (!novel) {
    if (novels.length === 0) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="text-gray-500 mb-4">正在加载小说数据...</div>
            <Button onClick={handleBackToNovels}>返回小说库</Button>
          </div>
        </div>
      );
    }
    
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-gray-500 mb-4">小说不存在或加载失败</div>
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

        <Card>
          <CardHeader>
            <CardTitle>{novel.title}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <div className="text-sm font-medium">
                创建时间: {format(new Date(novel.createdAt), 'yyyy-MM-dd HH:mm:ss')}
              </div>
              <div className="text-sm font-medium">
                更新时间: {format(new Date(novel.updatedAt), 'yyyy-MM-dd HH:mm:ss')}
              </div>
            </div>

            <div className="grid gap-2">
              <div className="text-sm font-medium">摘要</div>
              <Textarea
                value={novel.summary || ''}
                className="min-h-[80px] resize-none"
                readOnly
              />
              <Button onClick={generateSummary} disabled={isSummaryLoading}>
                {isSummaryLoading ? '生成中...' : '生成摘要'}
              </Button>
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
                {novel.chapters.length > 0 ? (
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
          </CardContent>
        </Card>
      </div>
      
      {/* AI功能提示弹框 */}
      <AiFunctionTipDialog
        open={currentTip.isOpen}
        onOpenChange={closeTip}
        functionName={getFunctionName(currentTip.functionType)}
      />
    </>
  );
};

export default NovelDetail;
