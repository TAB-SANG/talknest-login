
import { Novel, NovelChapter } from '@/types/novel';
import { useNovelCreate } from './novel/useNovelCreate';
import { useChapterOperations } from './novel/useChapterOperations';
import { useChapterOrder } from './novel/useChapterOrder';

export function useNovelOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { createNovel: createNovelBase, deleteNovel: deleteNovelBase } = useNovelCreate();
  const { addChapter, updateChapter, deleteChapter } = useChapterOperations(novels, setNovels);
  const { moveChapterUp, moveChapterDown } = useChapterOrder(novels, setNovels);

  const createNovel = async (title: string, description: string): Promise<Novel> => {
    return createNovelBase(title, description, novels, setNovels);
  };

  const deleteNovel = async (novelId: string): Promise<void> => {
    return deleteNovelBase(novelId, novels, setNovels);
  };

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
