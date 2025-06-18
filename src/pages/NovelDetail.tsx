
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
import { ArrowLeft, FileText, BookOpen, Save, Cloud } from 'lucide-react';

const NovelDetail = () => {
  const { novelId } = useParams<{ novelId: string }>();
  const navigate = useNavigate();
  const { novels, addChapter, deleteNovel } = useNovel();
  const { user } = useAuth();
  
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();

  // 获取当前小说，如果没找到就使用默认数据
  const novel = novels.find(n => n.id === novelId) || {
    id: novelId || 'default',
    title: '邪剑锋',
    description: '默认小说描述',
    chapters: [
      { id: '1', title: '第1章 樱子 激情剑越', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '2', title: '第2章 第一章 故逃名 审判地', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '3', title: '第3章 第二章 接引阁 净天神炎', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '4', title: '第4章 第三章 凌霄剑阁', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '5', title: '第5章 第四章 记名弟子', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '6', title: '第6章 第五章 剑修', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '7', title: '第7章 第六章 灵剑宗', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() },
      { id: '8', title: '第8章 第七章 冷锋飞', content: '章节内容...', createdAt: new Date(), updatedAt: new Date() }
    ],
    summary: '《霓虹夜恋》摘要（续）\n\n紫辰和微微在激情中引发神秘能量爆发，被血色漩涡卷入异世界。紫辰独自降落在一座大陆的审判血池中，经历洗涤仪建的蜕变，他被灵魂刺到新的宇宙风和黑蝶发现。两人向他解释这是专门接纳死亡或者的故乡。\n\n审判地根据罪孽程度审判来者，但紫辰作为穿越而来的凡人，反而得到净化洗礼。苏醒后的紫辰对新生环境充满困惑，清风师兄弟友好接待了他，随着紫辰逐新次复，这个异世界的神秘面纱正等待揭开，而微微的下落仍是个谜。',
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const handleBackToNovels = () => {
    navigate('/novel-editor');
  };

  const handleChapterTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setChapterTitle(e.target.value);
  };

  const handleChapterContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setChapterContent(e.target.value);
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
          </Button>
          <h1 className="text-2xl font-bold">《{novel.title}》</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Save className="h-4 w-4 mr-2" />
              保存到本地文件
            </Button>
            <Button variant="outline" size="sm">
              <Cloud className="h-4 w-4 mr-2" />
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
              {/* 章节列表标题和新增章节按钮 */}
              <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                <h2 className="text-lg font-semibold">章节列表</h2>
                <Button 
                  size="sm" 
                  onClick={() => {
                    setChapterTitle(`第${novel.chapters.length + 1}章`);
                    setChapterContent('');
                  }}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  新增章节
                </Button>
              </div>

              {/* 章节列表内容 */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-2">
                  {novel.chapters.map((chapter, index) => (
                    <div 
                      key={chapter.id} 
                      className="p-3 bg-white rounded border cursor-pointer hover:bg-gray-50 transition-colors flex items-center gap-3"
                    >
                      <FileText className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {chapter.title}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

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
              <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                <h2 className="text-lg font-semibold">章节总结</h2>
                <Button 
                  onClick={generateSummary} 
                  disabled={isSummaryLoading}
                  size="sm"
                  variant="outline"
                >
                  {isSummaryLoading ? '生成中...' : '生成摘要'}
                </Button>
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
                          <div>4. 紫辰开始感应阵生环境，微微下落不明</div>
                        </div>
                      </div>
                    </div>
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
