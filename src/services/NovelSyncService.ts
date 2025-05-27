
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Novel, NovelChapter } from '@/types/novel';
import { toStringArray } from '@/utils/markdownConverter';

export class NovelSyncService {
  constructor(private userId: string | undefined) {}

  async syncNovelToSupabase(novel: Novel): Promise<void> {
    if (!this.userId) {
      toast.error('请先登录');
      return Promise.reject(new Error('User not authenticated'));
    }

    try {
      // First sync the novel
      const { data: novelData, error: novelError } = await supabase
        .from('novels')
        .upsert({
          id: novel.id,
          user_id: this.userId,
          title: novel.title,
          description: novel.description,
          summary: novel.summary,
          tags: novel.tags,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (novelError) throw novelError;

      // Then sync all chapters
      for (let i = 0; i < novel.chapters.length; i++) {
        const chapter = novel.chapters[i];
        const { error: chapterError } = await supabase
          .from('novel_chapters')
          .upsert({
            id: chapter.id,
            novel_id: novel.id,
            title: chapter.title,
            content: chapter.content,
            position: i,
            updated_at: new Date().toISOString(),
          });

        if (chapterError) throw chapterError;
      }

      toast.success('同步到云端成功');
    } catch (error) {
      console.error('同步到Supabase失败:', error);
      toast.error('同步到云端失败');
      return Promise.reject(error);
    }
  }

  async loadNovelsFromSupabase(): Promise<Novel[]> {
    if (!this.userId) {
      toast.error('请先登录');
      return Promise.reject(new Error('User not authenticated'));
    }

    try {
      // Load all novels
      const { data: novelsData, error: novelsError } = await supabase
        .from('novels')
        .select('*')
        .eq('user_id', this.userId);

      if (novelsError) throw novelsError;

      if (!novelsData || novelsData.length === 0) {
        console.info('云端没有找到小说数据，保留本地数据');
        toast.info('云端没有找到小说数据');
        return [];
      }

      console.info(`从云端加载了 ${novelsData.length} 本小说`);
      const loadedNovels: Novel[] = [];

      // Load chapters for each novel
      for (const novelData of novelsData) {
        try {
          const { data: chaptersData, error: chaptersError } = await supabase
            .from('novel_chapters')
            .select('*')
            .eq('novel_id', novelData.id)
            .order('position', { ascending: true });

          if (chaptersError) {
            console.error(`加载小说 "${novelData.title}" 的章节失败:`, chaptersError);
            continue; // Skip this novel but continue with others
          }

          const chapters: NovelChapter[] = (chaptersData || []).map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            content: chapter.content || '',
            createdAt: new Date(chapter.created_at).toISOString(),
            updatedAt: new Date(chapter.updated_at).toISOString(),
          }));

          // Ensure tags is a string array
          const tags: string[] = toStringArray(novelData.tags);

          loadedNovels.push({
            id: novelData.id,
            title: novelData.title,
            description: novelData.description || '',
            summary: novelData.summary || '',
            tags: tags,
            chapters,
            createdAt: new Date(novelData.created_at).toISOString(),
            updatedAt: new Date(novelData.updated_at).toISOString(),
          });

          console.info(`加载小说成功: ${novelData.title}，包含 ${chapters.length} 个章节`);
        } catch (error) {
          console.error(`处理小说 "${novelData.title}" 时出错:`, error);
        }
      }

      return loadedNovels;
    } catch (error) {
      console.error('从Supabase加载失败:', error);
      toast.error('从云端加载失败');
      return Promise.reject(error);
    }
  }
}
