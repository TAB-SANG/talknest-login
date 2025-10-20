
import { Novel, NovelChapter } from '@/types/novel';
import { useNovelCreate } from './novel/useNovelCreate';
import { useChapterOperations } from './novel/useChapterOperations';
import { useChapterOrder } from './novel/useChapterOrder';

export function useNovelOperations(
  novels: Novel[], 
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>,
  saveNovelsToStorage: (novels: Novel[]) => boolean
) {
  const { createNovel, deleteNovel } = useNovelCreate(novels, setNovels, saveNovelsToStorage);
  const { addChapter, updateChapter, deleteChapter } = useChapterOperations(novels, setNovels, saveNovelsToStorage);
  const { moveChapterUp, moveChapterDown } = useChapterOrder(novels, setNovels, saveNovelsToStorage);

  const updateNovelTitle = async (novelId: string, title: string) => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...updatedNovels[novelIndex],
        title,
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      saveNovelsToStorage(updatedNovels);
    } catch (error) {
      console.error('更新小说标题失败:', error);
      throw error;
    }
  };

  return {
    createNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    deleteNovel,
    updateNovelTitle
  };
}
