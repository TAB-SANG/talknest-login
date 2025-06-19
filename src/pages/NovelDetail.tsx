
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';
import { useAuth } from '@/hooks/useAuth';
import useAiOperations from '@/hooks/useAiOperations';
import { NovelDetailHeader } from '@/components/novel/NovelDetailHeader';
import { NovelDetailContent } from '@/components/novel/NovelDetailContent';

const NovelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { novels, updateChapter, deleteChapter, moveChapterUp, moveChapterDown, addChapter } = useNovel();
  const { user } = useAuth();
  
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  
  // 更新小说摘要的函数
  const updateNovelSummary = (novelId: string, summary: string) => {
    // 这里可以通过NovelContext更新摘要，暂时使用localStorage
    const storedNovels = JSON.parse(localStorage.getItem('novels') || '[]');
    const updatedNovels = storedNovels.map((n: any) => 
      n.id === novelId 
        ? { ...n, summary, updatedAt: new Date() }
        : n
    );
    localStorage.setItem('novels', JSON.stringify(updatedNovels));
    
    // 触发页面刷新以显示更新后的摘要
    window.location.reload();
  };

  const { generateSummary, isSummaryProcessing } = useAiOperations(novels, updateNovelSummary);

  // 获取当前小说
  const novel = novels.find(n => n.id === id);

  const handleBackToNovels = () => {
    navigate('/novel-editor');
  };

  // 如果小说不存在，显示错误信息
  if (!novel) {
    return (
      <div className="container mx-auto p-4 h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">小说不存在</h1>
          <p className="text-gray-600 mb-4">您访问的小说可能已被删除或不存在。</p>
          <button 
            onClick={handleBackToNovels}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            返回小说列表
          </button>
        </div>
      </div>
    );
  }

  const selectedChapter = selectedChapterId ? novel.chapters.find(c => c.id === selectedChapterId) : null;

  const handleSelectChapter = (chapterId: string) => {
    setSelectedChapterId(chapterId);
    setEditingChapterId(null);
  };

  const handleEditChapter = (chapterId: string, title: string, content: string) => {
    setEditingChapterId(chapterId);
    setEditingTitle(title);
    setEditingContent(content);
    setSelectedChapterId(null);
  };

  const handleSaveEdit = async () => {
    if (!editingChapterId || !editingTitle.trim()) {
      toast.error('章节标题不能为空');
      return;
    }

    try {
      await updateChapter(novel.id, editingChapterId, editingTitle, editingContent);
      setEditingChapterId(null);
      setEditingTitle('');
      setEditingContent('');
      toast.success('章节更新成功');
    } catch (error) {
      console.error('更新章节失败:', error);
      toast.error('更新章节失败');
    }
  };

  const handleCancelEdit = () => {
    setEditingChapterId(null);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleDeleteChapter = async (chapterId: string) => {
    try {
      await deleteChapter(novel.id, chapterId);
      if (selectedChapterId === chapterId) {
        setSelectedChapterId(null);
      }
      toast.success('章节删除成功');
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
    }
  };

  const handleMoveChapterUp = async (chapterId: string) => {
    try {
      await moveChapterUp(novel.id, chapterId);
      toast.success('章节上移成功');
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
    }
  };

  const handleMoveChapterDown = async (chapterId: string) => {
    try {
      await moveChapterDown(novel.id, chapterId);
      toast.success('章节下移成功');
    } catch (error) {
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
    }
  };

  const handleAddChapter = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      const chapterNumber = novel.chapters.length + 1;
      const defaultTitle = `新章节${chapterNumber}`;
      const newChapter = await addChapter(novel.id, defaultTitle, '');
      toast.success('章节创建成功');
      // 自动选择新创建的章节进行编辑
      handleEditChapter(newChapter.id, newChapter.title, newChapter.content);
    } catch (error) {
      console.error('创建章节失败:', error);
      toast.error('创建章节失败');
    }
  };

  const handleGenerateSummary = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      const summary = await generateSummary(novel.id);
      if (summary) {
        toast.success('摘要生成完成');
      }
    } catch (error) {
      console.error('生成摘要失败:', error);
      toast.error('生成摘要失败');
    }
  };

  return (
    <div className="container mx-auto p-4 h-screen">
      <NovelDetailHeader 
        novel={novel}
        onBackToNovels={handleBackToNovels}
      />
      
      <NovelDetailContent
        novel={novel}
        selectedChapterId={selectedChapterId}
        selectedChapter={selectedChapter}
        editingChapterId={editingChapterId}
        editingTitle={editingTitle}
        editingContent={editingContent}
        isSummaryProcessing={isSummaryProcessing}
        onSelectChapter={handleSelectChapter}
        onEditChapter={handleEditChapter}
        onSaveEdit={handleSaveEdit}
        onCancelEdit={handleCancelEdit}
        onDeleteChapter={handleDeleteChapter}
        onMoveChapterUp={handleMoveChapterUp}
        onMoveChapterDown={handleMoveChapterDown}
        onAddChapter={handleAddChapter}
        onGenerateSummary={handleGenerateSummary}
        setEditingTitle={setEditingTitle}
        setEditingContent={setEditingContent}
      />
    </div>
  );
};

export default NovelDetail;
