
import { Novel, NovelChapter, NovelVolume } from '@/types/novel';
import { useNovelCreate } from './novel/useNovelCreate';
import { useChapterOperationsCompat } from './novel/useChapterOperationsCompat';
import { useVolumeOperations } from './novel/useVolumeOperations';

export function useNovelOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { createNovel, deleteNovel } = useNovelCreate(novels, setNovels);
  const chapterOps = useChapterOperationsCompat(novels, setNovels);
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
    addChapter: chapterOps.addChapter,
    updateChapter: chapterOps.updateChapter,
    deleteChapter: chapterOps.deleteChapter,
    moveChapterUp: chapterOps.moveChapterUp,
    moveChapterDown: chapterOps.moveChapterDown,
    deleteNovel,
    updateNovelTitle,
    addVolume,
    updateVolumeTitle,
    deleteVolume,
    moveVolumeUp,
    moveVolumeDown
  };
}
