
import { Novel, NovelChapter } from '@/types/novel';
import { useNovelCreate } from './novel/useNovelCreate';
import { useChapterOperations } from './novel/useChapterOperations';
import { useChapterOrder } from './novel/useChapterOrder';

export function useNovelOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { createNovel, deleteNovel } = useNovelCreate(novels, setNovels);
  const { addChapter, updateChapter, deleteChapter } = useChapterOperations(novels, setNovels);
  const { moveChapterUp, moveChapterDown } = useChapterOrder(novels, setNovels);

  return {
    createNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapterUp,
    moveChapterDown,
    deleteNovel
  };
}
