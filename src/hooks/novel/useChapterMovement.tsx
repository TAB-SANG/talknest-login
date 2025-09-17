import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export function useChapterMovement(novelId: string) {
  const moveChapterUpInVolume = async (chapterId: string, volumeId: string) => {
    try {
      // 获取该卷下所有章节
      const { data: volumeChapters } = await supabase
        .from('novel_chapters')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('volume_id', volumeId)
        .order('position', { ascending: true });

      if (!volumeChapters) throw new Error('获取章节列表失败');

      const currentChapterIndex = volumeChapters.findIndex(ch => ch.id === chapterId);
      if (currentChapterIndex <= 0) {
        throw new Error('已经是第一章');
      }

      // 交换位置
      const currentChapter = volumeChapters[currentChapterIndex];
      const prevChapter = volumeChapters[currentChapterIndex - 1];

      await supabase
        .from('novel_chapters')
        .update({ position: prevChapter.position })
        .eq('id', currentChapter.id);

      await supabase
        .from('novel_chapters')
        .update({ position: currentChapter.position })
        .eq('id', prevChapter.id);

    } catch (error) {
      console.error('上移章节失败:', error);
      throw error;
    }
  };

  const moveChapterDownInVolume = async (chapterId: string, volumeId: string) => {
    try {
      // 获取该卷下所有章节
      const { data: volumeChapters } = await supabase
        .from('novel_chapters')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('volume_id', volumeId)
        .order('position', { ascending: true });

      if (!volumeChapters) throw new Error('获取章节列表失败');

      const currentChapterIndex = volumeChapters.findIndex(ch => ch.id === chapterId);
      if (currentChapterIndex < 0 || currentChapterIndex >= volumeChapters.length - 1) {
        throw new Error('已经是最后一章');
      }

      // 交换位置
      const currentChapter = volumeChapters[currentChapterIndex];
      const nextChapter = volumeChapters[currentChapterIndex + 1];

      await supabase
        .from('novel_chapters')
        .update({ position: nextChapter.position })
        .eq('id', currentChapter.id);

      await supabase
        .from('novel_chapters')
        .update({ position: currentChapter.position })
        .eq('id', nextChapter.id);

    } catch (error) {
      console.error('下移章节失败:', error);
      throw error;
    }
  };

  return {
    moveChapterUpInVolume,
    moveChapterDownInVolume
  };
}