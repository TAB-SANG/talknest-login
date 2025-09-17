import { useState } from 'react';
import { toast } from 'sonner';
import { Novel } from '@/types/novel';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export function useNovelSync() {
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);

  const syncNovelToSupabase = async (novel: Novel): Promise<void> => {
    if (!user) {
      toast.error('请先登录');
      throw new Error('User not authenticated');
    }

    try {
      console.log('开始同步小说到Supabase:', novel.title);
      
      // 检查小说是否已存在
      const { data: existingNovel } = await supabase
        .from('novels')
        .select('id')
        .eq('id', novel.id)
        .single();

      if (!existingNovel) {
        // 创建小说记录
        const { error: novelError } = await supabase
          .from('novels')
          .insert({
            id: novel.id,
            user_id: user.id,
            title: novel.title,
            description: novel.description,
            summary: novel.summary,
            tags: novel.tags,
            created_at: novel.createdAt.toISOString(),
            updated_at: novel.updatedAt.toISOString(),
          });

        if (novelError) {
          console.error('创建小说记录失败:', novelError);
          throw novelError;
        }

        // 如果没有默认卷，创建一个
        const hasVolumes = novel.chapters.some(ch => ch.volume_id);
        if (!hasVolumes && novel.chapters.length > 0) {
          const volumeId = crypto.randomUUID();
          
          // 创建默认第一卷
          const { error: volumeError } = await supabase
            .from('novel_volumes')
            .insert({
              id: volumeId,
              novel_id: novel.id,
              title: '第1卷 序章',
              position: 1,
            });

          if (volumeError) {
            console.error('创建默认卷失败:', volumeError);
            throw volumeError;
          }

          // 将章节关联到卷
          for (let i = 0; i < novel.chapters.length; i++) {
            const chapter = novel.chapters[i];
            const { error: chapterError } = await supabase
              .from('novel_chapters')
              .insert({
                id: chapter.id,
                novel_id: novel.id,
                volume_id: volumeId,
                title: chapter.title,
                content: chapter.content,
                position: i + 1,
                created_at: chapter.createdAt.toISOString(),
                updated_at: chapter.updatedAt.toISOString(),
              });

            if (chapterError) {
              console.error('创建章节失败:', chapterError);
              throw chapterError;
            }
          }
        }

        console.log('小说同步到Supabase成功:', novel.title);
        toast.success(`小说"${novel.title}"同步成功`);
      } else {
        console.log('小说已存在于数据库中:', novel.title);
        toast.info(`小说"${novel.title}"已存在于云端`);
      }
    } catch (error) {
      console.error('同步小说到Supabase失败:', error);
      toast.error(`同步小说"${novel.title}"失败`);
      throw error;
    }
  };

  const syncAllNovelsToSupabase = async (novels: Novel[]): Promise<void> => {
    if (!user) {
      toast.error('请先登录');
      throw new Error('User not authenticated');
    }

    setSyncing(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      toast.info(`开始同步 ${novels.length} 本小说...`);
      
      for (const novel of novels) {
        try {
          await syncNovelToSupabase(novel);
          successCount++;
        } catch (error) {
          console.error('同步小说失败:', novel.title, error);
          errorCount++;
        }
      }

      if (errorCount === 0) {
        toast.success(`所有 ${successCount} 本小说同步成功！`);
      } else {
        toast.warning(`同步完成：${successCount} 本成功，${errorCount} 本失败`);
      }
    } catch (error) {
      console.error('批量同步失败:', error);
      toast.error('批量同步失败');
    } finally {
      setSyncing(false);
    }
  };

  return {
    syncNovelToSupabase,
    syncAllNovelsToSupabase,
    syncing
  };
}