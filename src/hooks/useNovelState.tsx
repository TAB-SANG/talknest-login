
import { useState, useEffect } from 'react';
import { Novel } from '@/contexts/AiContext';

export function useNovelState() {
  const [novels, setNovels] = useState<Novel[]>(() => {
    const saved = localStorage.getItem('novels');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(() => {
    return localStorage.getItem('currentNovelId');
  });

  const currentNovel = novels.find(n => n.id === currentNovelId) || null;

  // 存储小说到localStorage
  useEffect(() => {
    localStorage.setItem('novels', JSON.stringify(novels));
  }, [novels]);

  // 存储当前小说ID到localStorage
  useEffect(() => {
    if (currentNovelId) {
      localStorage.setItem('currentNovelId', currentNovelId);
    } else {
      localStorage.removeItem('currentNovelId');
    }
  }, [currentNovelId]);

  const selectNovel = (id: string) => {
    setCurrentNovelId(id);
  };

  return {
    novels,
    setNovels,
    currentNovel,
    currentNovelId,
    selectNovel
  };
}
