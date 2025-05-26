
import { useState } from 'react';
import { uid } from '@/utils/uid';
import { Novel } from '@/types/novel';

export function useNovelCreate() {
  const [isCreating, setIsCreating] = useState(false);

  const createNovel = async (
    title: string, 
    description: string,
    novels: Novel[],
    setNovels: React.Dispatch<React.SetStateAction<Novel[]>>
  ): Promise<Novel> => {
    setIsCreating(true);
    
    try {
      // 生成符合UUID格式的ID
      const novelId = uid();
      
      const newNovel: Novel = {
        id: novelId,
        title: title.trim(),
        description: description.trim(),
        chapters: [],
        summary: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log('创建新小说:', {
        id: newNovel.id,
        title: newNovel.title,
        isValidUUID: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(newNovel.id)
      });

      // 更新小说列表
      const updatedNovels = [...novels, newNovel];
      setNovels(updatedNovels);

      // 保存到本地存储
      localStorage.setItem('novels', JSON.stringify(updatedNovels));

      return newNovel;
    } catch (error) {
      console.error('创建小说失败:', error);
      throw error;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createNovel,
    isCreating
  };
}
