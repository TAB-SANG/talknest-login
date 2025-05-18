
import { useState, useRef } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';

export function useNovelTitleEditor() {
  const { novels } = useNovel();
  const [editingNovelId, setEditingNovelId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleStartEdit = (novelId: string, currentTitle: string) => {
    setEditingNovelId(novelId);
    setEditTitle(currentTitle);
    // 使用setTimeout确保在DOM更新后聚焦
    setTimeout(() => {
      if (editInputRef.current) {
        editInputRef.current.focus();
      }
    }, 0);
  };

  const handleCancelEdit = () => {
    setEditingNovelId(null);
  };

  const updateNovel = async (updatedNovel: Novel) => {
    try {
      // 实际使用时，这里应该调用 NovelContext 提供的方法来更新小说标题
      // 这里先简单地存到 localStorage 中，仅作演示
      const storedNovels = localStorage.getItem('novels');
      const novelArray = storedNovels ? JSON.parse(storedNovels) : [];
      const index = novelArray.findIndex((n: Novel) => n.id === updatedNovel.id);
      
      if (index === -1) return Promise.reject(new Error('小说不存在'));
      
      novelArray[index] = updatedNovel;
      localStorage.setItem('novels', JSON.stringify(novelArray));
      
      return Promise.resolve(updatedNovel);
    } catch (error) {
      return Promise.reject(error);
    }
  };

  const handleSaveEdit = async (novelId: string) => {
    if (!editTitle.trim()) {
      toast.error('小说标题不能为空');
      return;
    }

    try {
      // 更新小说标题
      const novel = novels.find(n => n.id === novelId);
      if (novel) {
        const updatedNovel = { 
          ...novel, 
          title: editTitle,
          updatedAt: new Date()
        };
        
        await updateNovel(updatedNovel);
        
        toast.success('小说标题已更新');
        setEditingNovelId(null);
      }
    } catch (error) {
      console.error('更新小说标题失败:', error);
      toast.error('更新小说标题失败');
    }
  };

  return {
    editingNovelId,
    editTitle,
    editInputRef,
    setEditTitle,
    handleStartEdit,
    handleCancelEdit,
    handleSaveEdit
  };
}
