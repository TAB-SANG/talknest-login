
import { Novel, NovelChapter, NovelVolume } from '@/types/novel';
import { useNovelCreate } from './novel/useNovelCreate';
import { useChapterOperations } from './novel/useChapterOperations';
import { useChapterOrder } from './novel/useChapterOrder';
import { useVolumeOperations } from './novel/useVolumeOperations';

export function useNovelOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { createNovel, deleteNovel } = useNovelCreate(novels, setNovels);
  const { addChapter, updateChapter, deleteChapter } = useChapterOperations(novels, setNovels);
  const { moveChapterUp, moveChapterDown } = useChapterOrder(novels, setNovels);
  const { addVolume, updateVolumeTitle, deleteVolume, moveVolumeUp, moveVolumeDown } = useVolumeOperations(novels, setNovels);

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
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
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
    updateNovelTitle,
    addVolume,
    updateVolumeTitle,
    deleteVolume,
    moveVolumeUp,
    moveVolumeDown
  };
}
