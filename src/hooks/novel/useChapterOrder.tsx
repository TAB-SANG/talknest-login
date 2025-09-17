import { toast } from 'sonner';
import { Novel } from '@/types/novel';
import { supabase } from '@/integrations/supabase/client';

export function useChapterOrder(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const moveChapterUp = async (novelId: string, chapterId: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

      // 获取当前章节和上一章节的position
      const { data: currentChapter } = await supabase
        .from('novel_chapters')
        .select('position')
        .eq('id', chapterId)
        .single();

      if (!currentChapter || currentChapter.position <= 1) {
        return Promise.resolve(); // 已经是第一章，无需上移
      }

      const { data: prevChapter } = await supabase
        .from('novel_chapters')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('position', currentChapter.position - 1)
        .single();

      if (!prevChapter) {
        return Promise.resolve(); // 没有上一章
      }

      // 交换两个章节的position
      const { error: error1 } = await supabase
        .from('novel_chapters')
        .update({ position: prevChapter.position })
        .eq('id', chapterId);

      const { error: error2 } = await supabase
        .from('novel_chapters')
        .update({ position: currentChapter.position })
        .eq('id', prevChapter.id);

      if (error1 || error2) {
        console.error('数据库更新章节位置失败:', error1 || error2);
        throw new Error('更新章节位置失败');
      }

      // 更新本地状态
      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        const chapters = [...novel.chapters];
        const index = chapters.findIndex(chapter => chapter.id === chapterId);
        
        if (index <= 0) return novel; // 如果是第一章，无法上移
        
        // 交换位置
        [chapters[index], chapters[index - 1]] = [chapters[index - 1], chapters[index]];
        
        return {
          ...novel,
          chapters,
          updatedAt: new Date()
        };
      }));
      
      return Promise.resolve();
    } catch (error) {
      console.error('上移章节失败:', error);
      toast.error('上移章节失败');
      return Promise.reject(error);
    }
  };

  const moveChapterDown = async (novelId: string, chapterId: string) => {
    try {
      if (!novelId || !chapterId) {
        throw new Error('小说ID或章节ID不能为空');
      }

      // 获取当前章节和下一章节的position
      const { data: currentChapter } = await supabase
        .from('novel_chapters')
        .select('position')
        .eq('id', chapterId)
        .single();

      if (!currentChapter) {
        throw new Error('章节不存在');
      }

      // 获取章节总数
      const { data: totalChapters } = await supabase
        .from('novel_chapters')
        .select('position')
        .eq('novel_id', novelId)
        .order('position', { ascending: false })
        .limit(1);

      if (!totalChapters || totalChapters.length === 0 || currentChapter.position >= totalChapters[0].position) {
        return Promise.resolve(); // 已经是最后一章，无需下移
      }

      const { data: nextChapter } = await supabase
        .from('novel_chapters')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('position', currentChapter.position + 1)
        .single();

      if (!nextChapter) {
        return Promise.resolve(); // 没有下一章
      }

      // 交换两个章节的position
      const { error: error1 } = await supabase
        .from('novel_chapters')
        .update({ position: nextChapter.position })
        .eq('id', chapterId);

      const { error: error2 } = await supabase
        .from('novel_chapters')
        .update({ position: currentChapter.position })
        .eq('id', nextChapter.id);

      if (error1 || error2) {
        console.error('数据库更新章节位置失败:', error1 || error2);
        throw new Error('更新章节位置失败');
      }

      // 更新本地状态
      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        const chapters = [...novel.chapters];
        const index = chapters.findIndex(chapter => chapter.id === chapterId);
        
        if (index < 0 || index >= chapters.length - 1) return novel; // 如果是最后一章，无法下移
        
        // 交换位置
        [chapters[index], chapters[index + 1]] = [chapters[index + 1], chapters[index]];
        
        return {
          ...novel,
          chapters,
          updatedAt: new Date()
        };
      }));
      
      return Promise.resolve();
    } catch (error) {
      console.error('下移章节失败:', error);
      toast.error('下移章节失败');
      return Promise.reject(error);
    }
  };

  return {
    moveChapterUp,
    moveChapterDown
  };
}
