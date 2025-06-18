
import { useState, useEffect } from 'react';
import { useNovel } from '@/contexts/NovelContext';
import { useApi } from '@/contexts/ApiContext';
import { toast } from 'sonner';

export function useIndexLogic() {
  const { novels, currentNovel, selectNovel } = useNovel();
  const { createNewConversation } = useApi();
  const [isNovelSelectionOpen, setIsNovelSelectionOpen] = useState(false);

  // Data consistency check
  useEffect(() => {
    console.log('=== 数据一致性检查 - 直接从 NovelContext ===');
    console.log('NovelContext 中的小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    console.log('NovelContext 中的小说数量:', novels.length);
    
    const storedNovelId = localStorage.getItem('currentNovelId');
    
    if (novels.length === 0) {
      console.log('NovelContext 小说列表为空，清理所有相关缓存');
      localStorage.removeItem('currentNovelId');
      return;
    }
    
    if (storedNovelId) {
      const novelExists = novels.some(novel => novel.id === storedNovelId);
      console.log(`检查小说ID ${storedNovelId} 是否在 NovelContext 中存在:`, novelExists);
      
      if (!novelExists) {
        console.log('检测到无效的小说ID，清理缓存并选择新的小说');
        localStorage.removeItem('currentNovelId');
        
        if (novels.length > 0) {
          const firstNovel = novels[0];
          console.log('从 NovelContext 选择第一个有效小说:', firstNovel.title, 'ID:', firstNovel.id);
          selectNovel(firstNovel.id);
          localStorage.setItem('currentNovelId', firstNovel.id);
        }
      } else {
        console.log('小说在 NovelContext 中存在，确保选中状态正确');
        selectNovel(storedNovelId);
      }
    } else if (novels.length > 0) {
      const firstNovel = novels[0];
      console.log('没有缓存，从 NovelContext 选择第一个小说:', firstNovel.title, 'ID:', firstNovel.id);
      selectNovel(firstNovel.id);
      localStorage.setItem('currentNovelId', firstNovel.id);
    }
    
    console.log('=== NovelContext 数据一致性检查完成 ===');
  }, [novels, selectNovel]);
  
  // Update localStorage when current novel changes
  useEffect(() => {
    if (currentNovel) {
      console.log('NovelContext 当前小说更新为:', currentNovel.title, 'ID:', currentNovel.id);
      localStorage.setItem('currentNovelId', currentNovel.id);
    }
  }, [currentNovel]);

  const handleCreateNewConversation = () => {
    console.log('=== 准备创建新对话 - 使用 NovelContext 数据 ===');
    console.log('NovelContext 中的小说数量:', novels.length);
    console.log('NovelContext 可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    if (novels.length === 0) {
      console.log('NovelContext 中没有可用小说，跳转到小说编辑器');
      toast.error('请先在小说库中创建一本小说');
      return;
    }
    
    console.log('打开小说选择对话框，传递 NovelContext 小说列表:', novels.length, '本');
    setIsNovelSelectionOpen(true);
  };

  const handleSelectNovelForConversation = (novelId: string) => {
    console.log('=== 处理小说选择 - 使用 NovelContext 数据 ===');
    console.log('用户选择的小说ID:', novelId);
    console.log('NovelContext 当前可用小说列表:', novels.map(n => ({ id: n.id, title: n.title })));
    
    const selectedNovel = novels.find(n => n.id === novelId);
    if (selectedNovel) {
      console.log('在 NovelContext 中找到选择的小说:', selectedNovel.title);
      
      selectNovel(novelId);
      localStorage.setItem('currentNovelId', novelId);
      
      createNewConversation(selectedNovel.title);
      toast.success(`已为《${selectedNovel.title}》创建新对话`);
      
      console.log('对话创建成功，小说:', selectedNovel.title);
    } else {
      console.error('严重错误：在 NovelContext 中找不到选择的小说');
      console.error('选择的ID:', novelId);
      console.error('NovelContext 可用小说:', novels);
      toast.error('选择的小说不存在，请刷新页面重试');
    }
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
