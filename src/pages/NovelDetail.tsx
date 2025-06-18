
import React, { useState } from 'react';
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
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"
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
import { ArrowLeft, FileText, BookOpen } from 'lucide-react';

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

  // 获取当前小说
  const novel = novels.find(n => n.id === novelId);

  if (!novel) {
    return (
      <div className="container mx-auto p-4">
        <Button variant="ghost" onClick={() => navigate('/novel-editor')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回小说库
        </Button>
        <div className="text-center">
          <p className="text-gray-500">小说未找到</p>
        </div>
      </div>
    );
  }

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

  return (
    <>
      <div className="container mx-auto p-4 h-screen">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={handleBackToNovels} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回小说库
          </Button>
          <h1 className="text-2xl font-bold">《{novel.title}》</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              保存到本地文件
            </Button>
            <Button variant="outline" size="sm">
              保存到云端
            </Button>
          </div>
        </div>

        <ResizablePanelGroup
          direction="horizontal"
          className="h-[calc(100vh-140px)] rounded-lg border"
        >
          {/* 左侧：章节列表 */}
          <ResizablePanel defaultSize={40} minSize={30}>
            <div className="h-full flex flex-col">
              {/* 章节列表标题 */}
              <div className="p-4 border-b bg-gray-50">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    章节列表
                  </h2>
                  <Button 
                    size="sm" 
                    onClick={() => {
                      setChapterTitle(`第${novel.chapters.length + 1}章`);
                      setChapterContent('');
                    }}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    新增章节
                  </Button>
                </div>
              </div>

              {/* 章节列表内容 */}
              <ScrollArea className="flex-1 p-4">
                {novel.chapters && novel.chapters.length > 0 ? (
                  <div className="space-y-2">
                    {novel.chapters.map((chapter, index) => (
                      <div 
                        key={chapter.id} 
                        className="p-3 bg-gray-50 rounded-lg border cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <BookOpen className="h-4 w-4 text-gray-500" />
                          <span className="font-medium text-sm">
                            第{index + 1}章 {chapter.title}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 pl-6">
                          {chapter.content.substring(0, 50)}...
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">暂无章节</p>
                  </div>
                )}
              </ScrollArea>

              {/* 写作提示区域 */}
              <div className="p-4 border-t bg-gray-50">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      写作提示
                    </label>
                    <Textarea
                      placeholder="在此输入写作提示，例如：写一段主角在森林中迷路的场景。"
                      className="min-h-[60px] resize-none text-sm"
                      value={chapterPrompt}
                      onChange={handleChapterPromptChange}
                    />
                  </div>
                  <Button 
                    onClick={generateNextChapter} 
                    disabled={isChapterLoading}
                    size="sm"
                    className="w-full"
                  >
                    {isChapterLoading ? '生成中...' : '生成下一章节'}
                  </Button>
                </div>
              </div>

              {/* 添加章节区域 */}
              <div className="p-4 border-t space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    章节标题
                  </label>
                  <Input
                    type="text"
                    placeholder="章节标题"
                    value={chapterTitle}
                    onChange={handleChapterTitleChange}
                    className="text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    章节内容
                  </label>
                  <Textarea
                    placeholder="章节内容"
                    className="min-h-[80px] resize-none text-sm"
                    value={chapterContent}
                    onChange={handleChapterContentChange}
                  />
                </div>
                <Button 
                  onClick={handleAddChapter} 
                  disabled={isSaving}
                  size="sm"
                  className="w-full"
                >
                  {isSaving ? '保存中...' : '添加章节'}
                </Button>
              </div>

              {/* 删除小说按钮 */}
              <div className="p-4 border-t">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="w-full" disabled={isDeleting}>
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
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteNovel}>确定</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* 右侧：章节总结 */}
          <ResizablePanel defaultSize={60} minSize={40}>
            <div className="h-full flex flex-col">
              {/* 章节总结标题 */}
              <div className="p-4 border-b bg-gray-50">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    章节总结
                  </h2>
                  <Button 
                    onClick={generateSummary} 
                    disabled={isSummaryLoading}
                    size="sm"
                    variant="outline"
                  >
                    {isSummaryLoading ? '生成中...' : '生成摘要'}
                  </Button>
                </div>
              </div>

              {/* 摘要内容区域 */}
              <div className="flex-1 p-4">
                <div className="h-full flex flex-col">
                  <div className="mb-3">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      摘要内容
                    </label>
                  </div>
                  
                  <div className="flex-1 bg-yellow-50 rounded-lg p-4 border">
                    {novel.summary ? (
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-medium text-sm mb-2">《{novel.title}》摘要（续）</h3>
                          <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {novel.summary}
                          </div>
                        </div>
                        
                        {/* 关键点 */}
                        <div className="border-t pt-3">
                          <h4 className="font-medium text-sm mb-2 text-gray-800">关键点：</h4>
                          <div className="text-sm text-gray-700 space-y-1">
                            <div>1. 激情引发能量共鸣，两人被卷入异世界</div>
                            <div>2. 紫辰在异判池经历蜕变，体质得到净化</div>
                            <div>3. 遇见清风和黑蝶，了解基础法阵置雷</div>
                            <div>4. 紫辰开始感应阵生环境，感觉下落不明</div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <BookOpen className="h-12 w-12 text-yellow-400 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">
                          暂无摘要，点击右上角按钮生成摘要
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 摘要说明 */}
                  <div className="mt-4 text-xs text-gray-600 bg-gray-50 rounded p-3">
                    摘要AI会根据已有的章节内容自动生成小说摘要，帮助您更好地把握故事脉络和人物发展。摘要将作为写作AI的参考，确保后续章节的连贯性。
                  </div>
                </div>
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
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
