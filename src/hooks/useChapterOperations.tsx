
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAi } from '@/contexts/AiContext';

export function useChapterOperations(novelId: string | undefined) {
  const navigate = useNavigate();
  const { 
    currentNovel, 
    addChapter, 
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    generateSummary,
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

  // 选择当前小说
  const selectCurrentNovel = () => {
    if (novelId && selectNovel) {
      selectNovel(novelId);
    }
  };

  // 如果没有找到小说，返回小说库
  const checkNovelExists = (novels: any[]) => {
    if (novels.length > 0 && novelId && !novels.find(novel => novel.id === novelId)) {
      toast.error('未找到指定小说');
      navigate('/novel-editor');
      return false;
    }
    return true;
  };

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

  return {
    // 状态
    editChapterId,
    editChapterTitle,
    editChapterContent,
    isEditChapterDialogOpen,
    deleteChapterId,
    isDeleteChapterDialogOpen,
    
    // 设置状态的方法
    setEditChapterTitle,
    setEditChapterContent,
    setIsEditChapterDialogOpen,
    setIsDeleteChapterDialogOpen,
    
    // 操作方法
    selectCurrentNovel,
    checkNovelExists,
    handleGoBack,
    handleAddChapter,
    handleEditChapter,
    handleUpdateChapter,
    handleDeleteChapterConfirm,
    handleDeleteChapter,
    handleGenerateSummary
  };
}
