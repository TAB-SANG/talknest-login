import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Novel, NovelChapter } from '@/types/novel';
import { toast } from 'sonner';

export function useChapterSync(
  novelId: string | undefined,
  novels: Novel[],
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>
) {
  // 从数据库同步章节数据
  const syncChaptersFromDatabase = async (novelId: string) => {
    try {
      const { data: chaptersData, error } = await supabase
        .from('novel_chapters')
        .select('*')
        .eq('novel_id', novelId)
        .order('position', { ascending: true });

      if (error) {
        console.error('同步章节数据失败:', error);
        return;
      }

      if (chaptersData) {
        // 转换数据库数据为本地格式
        const syncedChapters: NovelChapter[] = chaptersData.map(dbChapter => ({
          id: dbChapter.id,
          title: dbChapter.title,
          content: dbChapter.content || '',
          position: dbChapter.position,
          volume_id: dbChapter.volume_id,
          createdAt: new Date(dbChapter.created_at),
          updatedAt: new Date(dbChapter.updated_at)
        }));

        // 更新本地小说数据
        setNovels(prev => prev.map(novel => 
          novel.id === novelId 
            ? { ...novel, chapters: syncedChapters }
            : novel
        ));

        console.info('章节数据同步成功:', { novelId, chapters: syncedChapters.length });
      }
    } catch (error) {
      console.error('同步章节数据异常:', error);
    }
  };

  // 当novelId变化时同步数据
  useEffect(() => {
    if (novelId) {
      syncChaptersFromDatabase(novelId);
    }
  }, [novelId]);

  return {
    syncChaptersFromDatabase
  };
}