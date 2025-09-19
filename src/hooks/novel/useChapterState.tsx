import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface Chapter {
  id: string;
  title: string;
  content: string;
}

export function useChapterState() {
  const [chapters, setChapters] = useState<Chapter[]>(() => {
    // 从localStorage加载章节数据
    const saved = localStorage.getItem('novel-chapters');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    // 默认创建一个章节
    return [
      {
        id: crypto.randomUUID(),
        title: '第一章',
        content: ''
      }
    ];
  });

  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(() => {
    return chapters.length > 0 ? chapters[0].id : null;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');

  // 保存章节数据到localStorage
  useEffect(() => {
    localStorage.setItem('novel-chapters', JSON.stringify(chapters));
  }, [chapters]);

  const selectedChapter = selectedChapterId 
    ? chapters.find(c => c.id === selectedChapterId) 
    : null;

  const addChapter = () => {
    const newChapter: Chapter = {
      id: crypto.randomUUID(),
      title: `第${chapters.length + 1}章`,
      content: ''
    };
    
    setChapters(prev => [...prev, newChapter]);
    setSelectedChapterId(newChapter.id);
    
    // 自动进入编辑模式
    setIsEditing(true);
    setEditingTitle(newChapter.title);
    setEditingContent('');
    
    toast.success('章节创建成功');
  };

  const updateChapterTitle = (chapterId: string, title: string) => {
    setChapters(prev => prev.map(chapter =>
      chapter.id === chapterId
        ? { ...chapter, title }
        : chapter
    ));
    toast.success('章节标题更新成功');
  };

  const updateChapterContent = (chapterId: string, content: string) => {
    setChapters(prev => prev.map(chapter =>
      chapter.id === chapterId
        ? { ...chapter, content }
        : chapter
    ));
  };

  const deleteChapter = (chapterId: string) => {
    setChapters(prev => {
      const filtered = prev.filter(c => c.id !== chapterId);
      
      // 如果删除的是当前选中的章节，选择下一个
      if (selectedChapterId === chapterId) {
        const currentIndex = prev.findIndex(c => c.id === chapterId);
        const nextChapter = filtered[currentIndex] || filtered[currentIndex - 1] || filtered[0];
        setSelectedChapterId(nextChapter?.id || null);
      }
      
      return filtered;
    });
    
    // 如果正在编辑被删除的章节，退出编辑模式
    if (isEditing && selectedChapterId === chapterId) {
      setIsEditing(false);
      setEditingTitle('');
      setEditingContent('');
    }
    
    toast.success('章节删除成功');
  };

  const selectChapter = (chapterId: string) => {
    // 如果正在编辑，先询问是否保存
    if (isEditing) {
      const shouldSave = confirm('当前有未保存的更改，是否保存？');
      if (shouldSave) {
        saveCurrentEdit();
      }
      setIsEditing(false);
    }
    
    setSelectedChapterId(chapterId);
  };

  const startEdit = () => {
    if (selectedChapter) {
      setIsEditing(true);
      setEditingTitle(selectedChapter.title);
      setEditingContent(selectedChapter.content);
    }
  };

  const saveCurrentEdit = () => {
    if (selectedChapterId && isEditing) {
      updateChapterContent(selectedChapterId, editingContent);
      if (editingTitle !== selectedChapter?.title) {
        updateChapterTitle(selectedChapterId, editingTitle);
      }
      setIsEditing(false);
      toast.success('章节保存成功');
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleTitleChange = (title: string) => {
    setEditingTitle(title);
  };

  const handleContentChange = (content: string) => {
    setEditingContent(content);
  };

  return {
    chapters,
    selectedChapter,
    selectedChapterId,
    isEditing,
    editingTitle,
    editingContent,
    addChapter,
    updateChapterTitle,
    updateChapterContent,
    deleteChapter,
    selectChapter,
    startEdit,
    saveCurrentEdit,
    cancelEdit,
    handleTitleChange,
    handleContentChange
  };
}