import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChevronLeft, 
  ChevronUp, 
  ChevronDown, 
  MoreVertical, 
  FileText, 
  RefreshCcw, 
  Loader2, 
  Edit, 
  Trash2,
  CloudUpload,
  CloudOff,
  FileLineChart
} from 'lucide-react';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    novels, 
    currentNovel, 
    addChapter, 
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    generateSummary, 
    isSummaryProcessing,
    syncToSupabase,
    selectNovel,
    createOutline,
    updateOutline
  } = useAi();
  
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterContent, setNewChapterContent] = useState('');
  const [isNewChapterDialogOpen, setIsNewChapterDialogOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'chapters' | 'summary'>('chapters');
  const [isSyncing, setIsSyncing] = useState(false);
  
  // 编辑章节相关状态
  const [editChapterId, setEditChapterId] = useState<string | null>(null);
  const [editChapterTitle, setEditChapterTitle] = useState('');
  const [editChapterContent, setEditChapterContent] = useState('');
  const [isEditChapterDialogOpen, setIsEditChapterDialogOpen] = useState(false);
  
  // 删除章节相关状态
  const [deleteChapterId, setDeleteChapterId] = useState<string | null>(null);
  const [isDeleteChapterDialogOpen, setIsDeleteChapterDialogOpen] = useState(false);
  
  // 编辑大纲相关状态
  const [isEditOutlineDialogOpen, setIsEditOutlineDialogOpen] = useState(false);
  const [outlineContent, setOutlineContent] = useState('');

  useEffect(() => {
    if (id && selectNovel) {
      selectNovel(id);
    }
  }, [id, selectNovel]);

  useEffect(() => {
    if (novels.length > 0 && id && !novels.find(novel => novel.id === id)) {
      toast.error('未找到指定小说');
      navigate('/novel-editor');
    }
  }, [novels, id, navigate]);

  const handleGoBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/novel-editor');
  };

  const handleAddChapter = async () => {
    if (!currentNovel) {
      toast.error('小说不存在');
      return;
    }

    if (!newChapterTitle.trim()) {
      toast.error('请输入章节标题');
      return;
    }

    if (!newChapterContent.trim()) {
      toast.error('请输入章节内容');
      return;
    }

    try {
      await addChapter(currentNovel.id, newChapterTitle, newChapterContent);
      toast.success('章节添加成功');
      setNewChapterTitle('');
      setNewChapterContent('');
      setIsNewChapterDialogOpen(false);
    } catch (error) {
      console.error('添加章节失败:', error);
      toast.error('添加章节失败');
    }
  };

  const handleEditChapter = (chapterId: string) => {
    if (!currentNovel) return;
    
    const chapter = currentNovel.chapters.find(ch => ch.id === chapterId);
    if (!chapter) return;
    
    setEditChapterId(chapterId);
    setEditChapterTitle(chapter.title);
    setEditChapterContent(chapter.content);
    setIsEditChapterDialogOpen(true);
  };

  const handleUpdateChapter = async () => {
    if (!currentNovel || !editChapterId) {
      toast.error('小说或章节不存在');
      return;
    }

    if (!editChapterTitle.trim()) {
      toast.error('请输入章节标题');
      return;
    }

    if (!editChapterContent.trim()) {
      toast.error('请输入章节内容');
      return;
    }

    try {
      await updateChapter(currentNovel.id, editChapterId, editChapterTitle, editChapterContent);
      toast.success('章节更新成功');
      setEditChapterId(null);
      setEditChapterTitle('');
      setEditChapterContent('');
      setIsEditChapterDialogOpen(false);
    } catch (error) {
      console.error('更新章节失败:', error);
      toast.error('更新章节失败');
    }
  };

  const handleDeleteChapterConfirm = (chapterId: string) => {
    setDeleteChapterId(chapterId);
    setIsDeleteChapterDialogOpen(true);
  };

  const handleDeleteChapter = async () => {
    if (!currentNovel || !deleteChapterId) {
      toast.error('小说或章节不存在');
      return;
    }

    try {
      await deleteChapter(currentNovel.id, deleteChapterId);
      toast.success('章节删除成功');
      setDeleteChapterId(null);
      setIsDeleteChapterDialogOpen(false);
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
    }
  };

  const handleMoveChapterUp = async (chapterId: string) => {
    if (!currentNovel) return;
    
    try {
      await moveChapterUp(currentNovel.id, chapterId);
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
    }
  };

  const handleMoveChapterDown = async (chapterId: string) => {
    if (!currentNovel) return;
    
    try {
      await moveChapterDown(currentNovel.id, chapterId);
    } catch (error) {
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
    }
  };

  const handleGenerateSummary = async () => {
    if (!currentNovel) {
      toast.error('小说不存在');
      return;
    }

    try {
      await generateSummary(currentNovel.id);
      toast.success('摘要生成成功');
    } catch (error) {
      console.error('生成摘要失败:', error);
      toast.error('生成摘要失败');
    }
  };

  const handleSyncToSupabase = async () => {
    if (!currentNovel) {
      toast.error('小说不存在');
      return;
    }
    
    if (!user) {
      toast.error('请先登录');
      navigate('/login');
      return;
    }
    
    setIsSyncing(true);
    try {
      await syncToSupabase(currentNovel.id);
    } catch (error) {
      console.error('同步到云端失败:', error);
      toast.error('同步到云端失败');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleEditOutline = () => {
    if (!currentNovel) return;
    
    if (currentNovel.outline) {
      setOutlineContent(currentNovel.outline.content);
    } else {
      setOutlineContent('');
    }
    
    setIsEditOutlineDialogOpen(true);
  };

  const handleSaveOutline = async () => {
    if (!currentNovel) {
      toast.error('小说不存在');
      return;
    }

    try {
      if (currentNovel.outline) {
        await updateOutline(currentNovel.id, outlineContent);
      } else {
        await createOutline(currentNovel.id, outlineContent);
      }
      
      toast.success('大纲保存成功');
      setIsEditOutlineDialogOpen(false);
    } catch (error) {
      console.error('保存大纲失败:', error);
      toast.error('保存大纲失败');
    }
  };

  if (!currentNovel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleGoBack}
            className="mr-2"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-purple-600">{currentNovel.title}</h1>
        </div>
        
        {user && (
          <Button
            variant="outline"
            onClick={handleSyncToSupabase}
            disabled={isSyncing}
            className="flex items-center gap-1"
          >
            {isSyncing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                同步中...
              </>
            ) : (
              <>
                <CloudUpload className="h-4 w-4" />
                保存到云端
              </>
            )}
          </Button>
        )}
        
        {!user && (
          <Button
            variant="outline"
            onClick={() => navigate('/login')}
            className="flex items-center gap-1"
          >
            <CloudOff className="h-4 w-4" />
            未登录
          </Button>
        )}
      </header>

      <div className="flex-1 p-4 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">章节列表</h2>
              <Dialog open={isNewChapterDialogOpen} onOpenChange={setIsNewChapterDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700">
                    <FileText className="h-4 w-4" />
                    新增章节
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>添加新章节</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">章节标题</label>
                      <Input
                        placeholder="请输入章节标题"
                        value={newChapterTitle}
                        onChange={(e) => setNewChapterTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">章节内容</label>
                      <Textarea
                        placeholder="请输入章节内容"
                        value={newChapterContent}
                        onChange={(e) => setNewChapterContent(e.target.value)}
                        rows={10}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsNewChapterDialogOpen(false)}>取消</Button>
                    <Button onClick={handleAddChapter} className="bg-purple-600 hover:bg-purple-700">保存</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <Card className="flex-1 overflow-hidden">
              <ScrollArea className="h-full p-4">
                <div className="space-y-2">
                  <div className="flex items-center border rounded-md p-3 group bg-yellow-50">
                    <FileLineChart className="h-4 w-4 mr-2 text-amber-600" />
                    <div className="flex-1">
                      <span className="font-medium">大纲</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={handleEditOutline}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {currentNovel.chapters.length > 0 ? (
                  <div className="space-y-2 mt-2">
                    {currentNovel.chapters.map((chapter, index) => (
                      <div key={chapter.id} className="flex items-center border rounded-md p-3 group">
                        <FileText className="h-4 w-4 mr-2 text-gray-500" />
                        <div className="flex-1">
                          <span className="font-medium">
                            第{index + 1}章 {chapter.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleMoveChapterUp(chapter.id)}
                            disabled={index === 0}
                          >
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleMoveChapterDown(chapter.id)}
                            disabled={index === currentNovel.chapters.length - 1}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditChapter(chapter.id)}>
                                <Edit className="h-4 w-4 mr-2" />
                                编辑章节
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDeleteChapterConfirm(chapter.id)}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                删除章节
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-12 text-center text-gray-500 mt-2">
                    <FileText className="h-12 w-12 mb-4 opacity-30" />
                    <p className="mb-4">暂无章节</p>
                    <Button 
                      onClick={() => setIsNewChapterDialogOpen(true)}
                      variant="outline"
                    >
                      添加第一章
                    </Button>
                  </div>
                )}
              </ScrollArea>
            </Card>
          </div>

          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">章节总结</h2>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center gap-1"
                onClick={handleGenerateSummary}
                disabled={isSummaryProcessing}
              >
                {isSummaryProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCcw className="h-4 w-4" />
                )}
                生成总结
              </Button>
            </div>
            <Card className="flex-1 overflow-hidden">
              <div className="p-4 bg-yellow-50 text-amber-800 rounded-t-md flex items-center">
                <span className="font-medium">摘要内容</span>
                <ChevronDown className="h-4 w-4 ml-auto" />
              </div>
              <Separator />
              <ScrollArea className="h-[calc(100%-40px)] p-4">
                {currentNovel.summary ? (
                  <div className="whitespace-pre-wrap">
                    {currentNovel.summary}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-12 text-center text-gray-500">
                    {isSummaryProcessing ? (
                      <>
                        <Loader2 className="h-12 w-12 mb-4 animate-spin" />
                        <p>正在生成摘要...</p>
                      </>
                    ) : (
                      <>
                        <RefreshCcw className="h-12 w-12 mb-4 opacity-30" />
                        <p className="mb-4">暂无摘要</p>
                        <Button 
                          onClick={handleGenerateSummary}
                          variant="outline"
                        >
                          生成摘要
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </ScrollArea>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={isEditChapterDialogOpen} onOpenChange={setIsEditChapterDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>编辑章节</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">章节标题</label>
              <Input
                placeholder="请输入章节标题"
                value={editChapterTitle}
                onChange={(e) => setEditChapterTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">章节内容</label>
              <Textarea
                placeholder="请输入章节内容"
                value={editChapterContent}
                onChange={(e) => setEditChapterContent(e.target.value)}
                rows={10}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditChapterDialogOpen(false)}>取消</Button>
            <Button onClick={handleUpdateChapter} className="bg-purple-600 hover:bg-purple-700">更新</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteChapterDialogOpen} onOpenChange={setIsDeleteChapterDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除这个章节吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteChapterDialogOpen(false)}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteChapter} className="bg-red-600 hover:bg-red-700">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isEditOutlineDialogOpen} onOpenChange={setIsEditOutlineDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>编辑大纲</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">大纲内容</label>
              <Textarea
                placeholder="请输入大纲内容"
                value={outlineContent}
                onChange={(e) => setOutlineContent(e.target.value)}
                rows={15}
                className="font-mono text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOutlineDialogOpen(false)}>取消</Button>
            <Button onClick={handleSaveOutline} className="bg-purple-600 hover:bg-purple-700">保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NovelDetail;
