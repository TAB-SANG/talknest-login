import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface Chapter {
  id: string;
  title: string;
  content: string;
}

export function useChapterState() {
  const [chapters, setChapters] = useState<Chapter[]>(() => {
    const saved = localStorage.getItem('novelChapters');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // If parsing fails, return default
      }
    }
    // 默认章节
    return [
      {
        id: 'default-chapter',
        title: '第一章',
        content: ''
      }
    ];
  });

  const [selectedChapterId, setSelectedChapterId] = useState<string | null>('default-chapter');
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);

  // 保存到localStorage
  useEffect(() => {
    localStorage.setItem('novelChapters', JSON.stringify(chapters));
  }, [chapters]);

  const addChapter = () => {
    const newChapterNumber = chapters.length + 1;
    const newChapter: Chapter = {
      id: `chapter-${Date.now()}`,
      title: `第${newChapterNumber}章`,
      content: ''
    };
    
    setChapters(prev => [...prev, newChapter]);
    setSelectedChapterId(newChapter.id);
    setEditingChapterId(newChapter.id);
    toast.success('新章节已创建');
  };

  const updateChapter = (id: string, title: string, content: string) => {
    setChapters(prev => 
      prev.map(chapter => 
        chapter.id === id 
          ? { ...chapter, title, content }
          : chapter
      )
    );
    setEditingChapterId(null);
    toast.success('章节已保存');
  };

  const deleteChapter = (id: string) => {
    if (chapters.length <= 1) {
      toast.error('至少需要保留一个章节');
      return;
    }
    
    setChapters(prev => prev.filter(chapter => chapter.id !== id));
    
    if (selectedChapterId === id) {
      setSelectedChapterId(chapters[0]?.id || null);
    }
    if (editingChapterId === id) {
      setEditingChapterId(null);
    }
    
    toast.success('章节已删除');
  };

  const selectChapter = (id: string) => {
    if (editingChapterId) {
      toast.error('请先保存当前编辑的章节');
      return;
    }
    setSelectedChapterId(id);
  };

  const startEditing = (id: string) => {
    setEditingChapterId(id);
    setSelectedChapterId(id);
  };

  const cancelEditing = () => {
    setEditingChapterId(null);
  };

  const selectedChapter = chapters.find(c => c.id === selectedChapterId) || null;
  const editingChapter = chapters.find(c => c.id === editingChapterId) || null;

  return {
    chapters,
    selectedChapter,
    editingChapter,
    selectedChapterId,
    editingChapterId,
    addChapter,
    updateChapter,
    deleteChapter,
    selectChapter,
    startEditing,
    cancelEditing,
    isEditing: !!editingChapterId
  };
}