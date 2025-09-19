import { toast } from 'sonner';
import { Novel } from '@/types/novel';

export function useChapterOrder(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const moveChapterUp = async (novelId: string, volumeId: string, chapterId: string) => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) return;

      const novel = novels[novelIndex];
      const volumeIndex = novel.volumes.findIndex(v => v.id === volumeId);
      if (volumeIndex === -1) return;

      const volume = novel.volumes[volumeIndex];
      const chapterIndex = volume.chapters.findIndex(c => c.id === chapterId);
      if (chapterIndex === -1 || chapterIndex === 0) return;

      const updatedChapters = [...volume.chapters];
      [updatedChapters[chapterIndex - 1], updatedChapters[chapterIndex]] = 
      [updatedChapters[chapterIndex], updatedChapters[chapterIndex - 1]];

      // 重新排序章节标题
      const reorderedChapters = updatedChapters.map((chapter, index) => ({
        ...chapter,
        title: chapter.title.includes('第') && chapter.title.includes('章') 
          ? `第${index + 1}章`
          : chapter.title
      }));

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: novel.volumes.map((vol, vIndex) =>
          vIndex === volumeIndex
            ? { ...vol, chapters: reorderedChapters, updatedAt: new Date() }
            : vol
        ),
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
    }
  };

  const moveChapterDown = async (novelId: string, volumeId: string, chapterId: string) => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) return;

      const novel = novels[novelIndex];
      const volumeIndex = novel.volumes.findIndex(v => v.id === volumeId);
      if (volumeIndex === -1) return;

      const volume = novel.volumes[volumeIndex];
      const chapterIndex = volume.chapters.findIndex(c => c.id === chapterId);
      if (chapterIndex === -1 || chapterIndex === volume.chapters.length - 1) return;

      const updatedChapters = [...volume.chapters];
      [updatedChapters[chapterIndex], updatedChapters[chapterIndex + 1]] = 
      [updatedChapters[chapterIndex + 1], updatedChapters[chapterIndex]];

      // 重新排序章节标题
      const reorderedChapters = updatedChapters.map((chapter, index) => ({
        ...chapter,
        title: chapter.title.includes('第') && chapter.title.includes('章') 
          ? `第${index + 1}章`
          : chapter.title
      }));

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: novel.volumes.map((vol, vIndex) =>
          vIndex === volumeIndex
            ? { ...vol, chapters: reorderedChapters, updatedAt: new Date() }
            : vol
        ),
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
    }
  };

  return {
    moveChapterUp,
    moveChapterDown
  };
}
