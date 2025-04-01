
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAi } from '@/contexts/AiContext';
import { useAuth } from '@/contexts/AuthContext'; // Updated import path
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import NovelHeader from '@/components/novel/NovelHeader';
import ChapterList from '@/components/novel/ChapterList';
import NovelSummary from '@/components/novel/NoveSummary';
import ChapterEditDialog from '@/components/novel/ChapterEditDialog';
import DeleteChapterDialog from '@/components/novel/DeleteChapterDialog';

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
    selectNovel 
  } = useAi();
  
  // 编辑章节相关状态
  const [editChapterId, setEditChapterId] = useState<string | null>(null);
  const [editChapterTitle, setEditChapterTitle] = useState('');
  const [editChapterContent, setEditChapterContent] = useState('');
  const [isEditChapterDialogOpen, setIsEditChapterDialogOpen] = useState(false);
  
  // 删除章节相关状态
  const [deleteChapterId, setDeleteChapterId] = useState<string | null>(null);
  const [isDeleteChapterDialogOpen, setIsDeleteChapterDialogOpen] = useState(false);
  
  // 同步状态
  const [isSyncing, setIsSyncing] = useState(false);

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

  // 处理返回按钮点击事件
  const handleGoBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/novel-editor');
  };

  const handleAddChapter = async (title: string, content: string) => {
    if (!currentNovel) {
      toast.error('小说不存在');
      return;
    }

    try {
      await addChapter(currentNovel.id, title, content);
      toast.success('章节添加成功');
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
      <NovelHeader 
        title={currentNovel.title}
        user={user}
        isSyncing={isSyncing}
        onSyncToSupabase={handleSyncToSupabase}
        onGoBack={handleGoBack}
      />

      <div className="flex-1 p-4 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
          {/* 左侧章节列表 */}
          <ChapterList 
            chapters={currentNovel.chapters}
            onAddChapter={handleAddChapter}
            onEditChapter={handleEditChapter}
            onDeleteChapterConfirm={handleDeleteChapterConfirm}
            onMoveChapterUp={moveChapterUp.bind(null, currentNovel.id)}
            onMoveChapterDown={moveChapterDown.bind(null, currentNovel.id)}
          />

          {/* 右侧摘要 */}
          <NovelSummary 
            summary={currentNovel.summary}
            isSummaryProcessing={isSummaryProcessing}
            onGenerateSummary={handleGenerateSummary}
          />
        </div>
      </div>

      {/* 编辑章节对话框 */}
      <ChapterEditDialog 
        isOpen={isEditChapterDialogOpen}
        onOpenChange={setIsEditChapterDialogOpen}
        title={editChapterTitle}
        content={editChapterContent}
        onTitleChange={setEditChapterTitle}
        onContentChange={setEditChapterContent}
        onUpdate={handleUpdateChapter}
      />

      {/* 删除章节确认对话框 */}
      <DeleteChapterDialog 
        isOpen={isDeleteChapterDialogOpen}
        onOpenChange={setIsDeleteChapterDialogOpen}
        onDelete={handleDeleteChapter}
      />
    </div>
  );
};

export default NovelDetail;
