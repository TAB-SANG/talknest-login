
import { useState, useEffect } from 'react';
import { useNovel } from '@/contexts/NovelContext';
import { useApi } from '@/contexts/ApiContext';
import { toast } from 'sonner';

export function useIndexLogic() {
  const { novels, currentNovel, selectNovel } = useNovel();
  const { createNewConversation } = useApi();
  const [isNovelSelectionOpen, setIsNovelSelectionOpen] = useState(false);

  // 简化的数据一致性检查
  useEffect(() => {
    console.log('=== IndexLogic 数据检查 ===');
    console.log('可用小说数量:', novels.length);
    console.log('可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    if (novels.length === 0) {
      console.log('没有可用小说，清理缓存');
      localStorage.removeItem('currentNovelId');
      return;
    }
    
    const storedNovelId = localStorage.getItem('currentNovelId');
    console.log('缓存的小说ID:', storedNovelId);
    
    // 检查当前选中的小说是否有效
    if (currentNovel) {
      const novelExists = novels.some(novel => novel.id === currentNovel.id);
      console.log('当前小说是否存在:', novelExists, currentNovel.title);
      
      if (!novelExists) {
        console.log('当前小说已不存在，重新选择');
        const firstNovel = novels[0];
        selectNovel(firstNovel.id);
        localStorage.setItem('currentNovelId', firstNovel.id);
      }
    } else if (storedNovelId) {
      // 如果有缓存但没有当前小说，检查缓存是否有效
      const novelExists = novels.some(novel => novel.id === storedNovelId);
      if (novelExists) {
        console.log('从缓存恢复小说选择:', storedNovelId);
        selectNovel(storedNovelId);
      } else {
        console.log('缓存的小说不存在，选择第一个有效小说');
        const firstNovel = novels[0];
        selectNovel(firstNovel.id);
        localStorage.setItem('currentNovelId', firstNovel.id);
      }
    } else {
      // 没有缓存，选择第一个小说
      const firstNovel = novels[0];
      console.log('没有缓存，选择第一个小说:', firstNovel.title);
      selectNovel(firstNovel.id);
      localStorage.setItem('currentNovelId', firstNovel.id);
    }
    
    console.log('=== IndexLogic 数据检查完成 ===');
  }, [novels.length]); // 只依赖小说数量变化

  // 当currentNovel变化时更新缓存
  useEffect(() => {
    if (currentNovel) {
      console.log('更新当前小说缓存:', currentNovel.title, currentNovel.id);
      localStorage.setItem('currentNovelId', currentNovel.id);
    }
  }, [currentNovel?.id]);

  const handleCreateNewConversation = () => {
    console.log('=== 创建新对话 ===');
    console.log('可用小说数量:', novels.length);
    
    if (novels.length === 0) {
      console.log('没有可用小说，提示用户创建');
      toast.error('请先在小说库中创建一本小说');
      return;
    }
    
    console.log('打开小说选择对话框');
    setIsNovelSelectionOpen(true);
  };

  const handleSelectNovelForConversation = (novelId: string) => {
    console.log('=== 处理对话小说选择 ===');
    console.log('选择的小说ID:', novelId);
    
    const selectedNovel = novels.find(n => n.id === novelId);
    if (!selectedNovel) {
      console.error('选择的小说不存在:', novelId);
      console.error('可用小说:', novels.map(n => ({ id: n.id, title: n.title })));
      toast.error('选择的小说不存在，请刷新页面重试');
      return;
    }
    
    console.log('找到选择的小说:', selectedNovel.title);
    
    // 确保选中状态正确
    selectNovel(novelId);
    localStorage.setItem('currentNovelId', novelId);
    
    // 创建对话
    createNewConversation(selectedNovel.title);
    toast.success(`已为《${selectedNovel.title}》创建新对话`);
    
    console.log('对话创建成功');
  };

  return {
    novels,
    currentNovel,
    isNovelSelectionOpen,
    setIsNovelSelectionOpen,
    handleCreateNewConversation,
    handleSelectNovelForConversation
  };
}
