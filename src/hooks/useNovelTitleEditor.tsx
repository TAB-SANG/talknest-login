
import { useState, useRef } from 'react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { useNovel } from '@/contexts/NovelContext';

export function useNovelTitleEditor() {
  const { novels, selectNovel } = useNovel();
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
        
        // 找到小说并更新它
        const updatedNovels = novels.map(n => 
          n.id === novelId ? updatedNovel : n
        );
        
        // 通过selectNovel触发状态更新
        selectNovel(novelId);
        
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
