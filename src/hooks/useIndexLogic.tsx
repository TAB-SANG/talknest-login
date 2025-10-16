
import { useState, useEffect } from 'react';
import { useNovel } from '@/contexts/NovelContext';
import { useApi } from '@/contexts/ApiContext';
import { toast } from 'sonner';

export function useIndexLogic() {
  const { novels, currentNovel, selectNovel } = useNovel();
  const { createNewConversation } = useApi();
  const [isNovelSelectionOpen, setIsNovelSelectionOpen] = useState(false);

  // 简化的初始化逻辑 - 只在有小说时选择第一个
  useEffect(() => {
    if (novels.length > 0 && !currentNovel) {
      const storedNovelId = localStorage.getItem('currentNovelId');
      const targetNovel = storedNovelId 
        ? novels.find(n => n.id === storedNovelId) 
        : novels[0];
      
      if (targetNovel) {
        selectNovel(targetNovel.id);
        localStorage.setItem('currentNovelId', targetNovel.id);
      }
    }
  }, [novels.length, currentNovel, selectNovel]);

  const handleCreateNewConversation = () => {
    if (novels.length === 0) {
      toast.error('请先在小说库中创建一本小说');
      return;
    }
    setIsNovelSelectionOpen(true);
  };

  const handleSelectNovelForConversation = (novelId: string) => {
    const selectedNovel = novels.find(n => n.id === novelId);
    if (!selectedNovel) {
      toast.error('选择的小说不存在');
      return;
    }
    
    selectNovel(novelId);
    localStorage.setItem('currentNovelId', novelId);
    createNewConversation(selectedNovel.title);
    toast.success(`已为《${selectedNovel.title}》创建新对话`);
  };

  const handleStartChatWithoutNovel = () => {
    // 不修改 currentNovel，不写入 localStorage
    createNewConversation();
    toast.success('已创建不绑定小说的对话');
    setIsNovelSelectionOpen(false);
  };

  return {
    novels,
    currentNovel,
    isNovelSelectionOpen,
    setIsNovelSelectionOpen,
    handleCreateNewConversation,
    handleSelectNovelForConversation,
    handleStartChatWithoutNovel
  };
}
