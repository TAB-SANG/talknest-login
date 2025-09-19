
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Novel, NovelChapter } from '@/types/novel';
import { toStringArray } from '@/utils/markdownConverter';
import { getAllChapters } from '@/utils/novelCompatibilityHelpers';

export class NovelSyncService {
  constructor(private userId: string | undefined) {}

  async syncNovelToSupabase(novel: Novel): Promise<void> {
    if (!this.userId) {
      toast.error('请先登录');
      return Promise.reject(new Error('User not authenticated'));
    }

    try {
      console.log('开始同步小说到 Supabase:', novel.title);
      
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

      if (novelError) {
        console.error('同步小说失败:', novelError);
        throw novelError;
      }

      console.log('小说同步成功，开始同步章节...');

      // Delete existing chapters first to ensure consistency
      const { error: deleteError } = await supabase
        .from('novel_chapters')
        .delete()
        .eq('novel_id', novel.id);

      if (deleteError) {
        console.error('删除旧章节失败:', deleteError);
        throw deleteError;
      }

      // Then sync all chapters
      const allChapters = getAllChapters(novel);
      for (let i = 0; i < allChapters.length; i++) {
        const chapter = allChapters[i];
        const { error: chapterError } = await supabase
          .from('novel_chapters')
          .insert({
            id: chapter.id,
            novel_id: novel.id,
            title: chapter.title,
            content: chapter.content,
            position: i,
            created_at: chapter.createdAt.toISOString(),
            updated_at: chapter.updatedAt.toISOString(),
          });

        if (chapterError) {
          console.error('同步章节失败:', chapterError);
          throw chapterError;
        }
      }

      console.log('小说和章节同步完成:', novel.title);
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
      console.log('开始从 Supabase 加载小说数据...');
      
      // Load all novels
      const { data: novelsData, error: novelsError } = await supabase
        .from('novels')
        .select('*')
        .eq('user_id', this.userId)
        .order('updated_at', { ascending: false });

      if (novelsError) {
        console.error('加载小说失败:', novelsError);
        throw novelsError;
      }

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

          const defaultVolumeId = crypto.randomUUID();
          const chapters: NovelChapter[] = (chaptersData || []).map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            content: chapter.content || '',
            volumeId: defaultVolumeId, // Add required volumeId field
            createdAt: new Date(chapter.created_at),
            updatedAt: new Date(chapter.updated_at),
          }));

          // Ensure tags is a string array
          const tags: string[] = toStringArray(novelData.tags);

          loadedNovels.push({
            id: novelData.id,
            title: novelData.title,
            description: novelData.description || '',
            summary: novelData.summary || '',
            tags: tags,
            volumes: [{
              id: defaultVolumeId,
              title: '第一卷',
              chapters,
              createdAt: new Date(novelData.created_at),
              updatedAt: new Date(novelData.updated_at),
            }],
            createdAt: new Date(novelData.created_at),
            updatedAt: new Date(novelData.updated_at),
          });

          console.info(`加载小说成功: ${novelData.title}，包含 ${chapters.length} 个章节`);
        } catch (error) {
          console.error(`处理小说 "${novelData.title}" 时出错:`, error);
        }
      }

      console.log('所有小说数据加载完成，总计:', loadedNovels.length, '本');
      return loadedNovels;
    } catch (error) {
      console.error('从Supabase加载失败:', error);
      toast.error('从云端加载失败');
      return Promise.reject(error);
    }
  }

  async deleteNovelFromSupabase(novelId: string): Promise<void> {
    if (!this.userId) {
      toast.error('请先登录');
      return Promise.reject(new Error('User not authenticated'));
    }

    try {
      console.log('开始从 Supabase 删除小说:', novelId);
      
      // First delete all chapters
      const { error: chaptersError } = await supabase
        .from('novel_chapters')
        .delete()
        .eq('novel_id', novelId);

      if (chaptersError) {
        console.error('删除章节失败:', chaptersError);
        throw chaptersError;
      }

      // Then delete the novel
      const { error: novelError } = await supabase
        .from('novels')
        .delete()
        .eq('id', novelId)
        .eq('user_id', this.userId);

      if (novelError) {
        console.error('删除小说失败:', novelError);
        throw novelError;
      }

      console.log('小说删除完成:', novelId);
    } catch (error) {
      console.error('从Supabase删除失败:', error);
      return Promise.reject(error);
    }
  }
}
