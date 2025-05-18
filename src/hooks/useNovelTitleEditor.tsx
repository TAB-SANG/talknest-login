
import { useState, useRef } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

export function useNovelTitleEditor(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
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
    // 寻找小说在数组中的位置
    const index = novels.findIndex(n => n.id === updatedNovel.id);
    if (index === -1) return Promise.reject(new Error('小说不存在'));
    
    // 创建更新后的小说数组
    const updatedNovels = [...novels];
    updatedNovels[index] = updatedNovel;
    
    // 更新本地存储并返回结果
    localStorage.setItem('novels', JSON.stringify(updatedNovels));
    setNovels(updatedNovels);
    return Promise.resolve(updatedNovel);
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
