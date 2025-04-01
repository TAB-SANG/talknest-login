
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Novel, NovelChapter } from '@/types/novel';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';

export function useSupabaseSync(
  novels: Novel[],
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>,
  currentNovel: Novel | null,
  selectNovel: (id: string) => void,
  user: User | undefined
) {
  const [isSyncing, setIsSyncing] = useState(false);

  // 从 Supabase 加载数据
  const loadFromSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    setIsSyncing(true);
    try {
      // 获取所有小说
      const { data: novelsData, error: novelsError } = await supabase
        .from('novels')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (novelsError) {
        throw novelsError;
      }

      if (!novelsData || novelsData.length === 0) {
        setNovels([]);
        selectNovel('');
        toast.info('没有找到小说数据');
        return;
      }

      // 获取所有章节
      const { data: chaptersData, error: chaptersError } = await supabase
        .from('novel_chapters')
        .select('*')
        .in('novel_id', novelsData.map(novel => novel.id))
        .order('position', { ascending: true });

      if (chaptersError) {
        throw chaptersError;
      }

      // 组装数据
      const loadedNovels: Novel[] = novelsData.map(novel => ({
        id: novel.id,
        title: novel.title,
        description: novel.description || '',
        summary: novel.summary || '',
        tags: novel.tags || [],
        chapters: chaptersData
          .filter(chapter => chapter.novel_id === novel.id)
          .map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            content: chapter.content || '',
            position: chapter.position,
            createdAt: chapter.created_at,
            updatedAt: chapter.updated_at,
          })),
        createdAt: novel.created_at,
        updatedAt: novel.updated_at,
      }));

      setNovels(loadedNovels);
      toast.success('从云端加载数据成功');
    } catch (error) {
      console.error('加载数据失败:', error);
      toast.error('加载数据失败');
    } finally {
      setIsSyncing(false);
    }
  };

  // 同步数据到 Supabase
  const syncToSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!currentNovel) {
      toast.error('没有选中的小说');
      return;
    }

    setIsSyncing(true);
    try {
      // 更新或插入小说
      const { data: novelData, error: novelError } = await supabase
        .from('novels')
        .upsert(
          {
            id: currentNovel.id,
            title: currentNovel.title,
            description: currentNovel.description,
            summary: currentNovel.summary,
            tags: currentNovel.tags,
            user_id: user.id,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        )
        .select('*')
        .single();

      if (novelError) {
        throw novelError;
      }

      // 同步章节数据
      for (const chapter of currentNovel.chapters) {
        const { error: chapterError } = await supabase
          .from('novel_chapters')
          .upsert(
            {
              id: chapter.id,
              novel_id: currentNovel.id,
              title: chapter.title,
              content: chapter.content,
              position: chapter.position || 0, // 使用默认值处理可能不存在的position
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          );

        if (chapterError) {
          throw chapterError;
        }
      }

      // 检查是否有需要删除的章节
      const { data: existingChapters, error: fetchError } = await supabase
        .from('novel_chapters')
        .select('id')
        .eq('novel_id', currentNovel.id);

      if (fetchError) {
        throw fetchError;
      }

      // 找出需要删除的章节ID
      const existingIds = existingChapters.map(ch => ch.id);
      const currentIds = currentNovel.chapters.map(ch => ch.id);
      const toDeleteIds = existingIds.filter(id => !currentIds.includes(id));

      if (toDeleteIds.length > 0) {
        const { error: deleteError } = await supabase
          .from('novel_chapters')
          .delete()
          .in('id', toDeleteIds);

        if (deleteError) {
          throw deleteError;
        }
      }

      toast.success('保存到云端成功');

      // 刷新小说列表
      loadFromSupabase();
    } catch (error) {
      console.error('同步数据失败:', error);
      toast.error('同步数据失败');
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    syncToSupabase,
    loadFromSupabase,
    isSyncing,
  };
}
