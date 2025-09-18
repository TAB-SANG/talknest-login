
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/types/novel';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export function useNovelCreate(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { user } = useAuth();

  const createNovel = async (title: string, description: string): Promise<Novel> => {
    try {
      const novelId = crypto.randomUUID();
      const volumeId = crypto.randomUUID();
      const chapterId = crypto.randomUUID();

      // 创建默认第一章
      const defaultChapter: NovelChapter = {
        id: chapterId,
        title: '第1章 开篇',
        content: '',
        position: 1,
        volume_id: volumeId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const newNovel: Novel = {
        id: novelId,
        title,
        description,
        chapters: [defaultChapter],
        summary: '',
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // 如果用户已登录，同步到Supabase
      if (user) {
        console.log('同步新小说到Supabase:', novelId);
        
        // 创建小说记录
        const { error: novelError } = await supabase
          .from('novels')
          .insert({
            id: novelId,
            user_id: user.id,
            title,
            description,
            summary: '',
            tags: [],
          });

        if (novelError) {
          console.error('创建小说记录失败:', novelError);
          throw novelError;
        }

        // 创建默认第一卷
        const { error: volumeError } = await supabase
          .from('novel_volumes')
          .insert({
            id: volumeId,
            novel_id: novelId,
            title: '第1卷 序章',
            position: 1,
          });

        if (volumeError) {
          console.error('创建默认卷失败:', volumeError);
          throw volumeError;
        }

        // 创建默认第一章
        const { error: chapterError } = await supabase
          .from('novel_chapters')
          .insert({
            id: chapterId,
            novel_id: novelId,
            volume_id: volumeId,
            title: '第1章 开篇',
            content: '',
            position: 1,
          });

        if (chapterError) {
          console.error('创建默认章节失败:', chapterError);
          throw chapterError;
        }

        console.log('小说、卷和章节同步到Supabase成功');
      }

      const updatedNovels = [...novels, newNovel];
      setNovels(updatedNovels);
      
      // 立即保存到 localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      // 触发自定义事件通知其他组件数据已更新
      window.dispatchEvent(new CustomEvent('novelsUpdated', { 
        detail: { novels: updatedNovels } 
      }));
      
      console.info('新小说创建成功:', { id: newNovel.id, title: newNovel.title });
      toast.success('小说创建成功，已包含默认第一卷和第一章');
      return newNovel;
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
      throw error;
    }
  };

  const deleteNovel = async (novelId: string): Promise<void> => {
    try {
      // 如果用户已登录，从Supabase删除
      if (user) {
        console.log('从Supabase删除小说:', novelId);
        
        // 删除章节
        const { error: chapterError } = await supabase
          .from('novel_chapters')
          .delete()
          .eq('novel_id', novelId);

        if (chapterError) {
          console.error('删除章节失败:', chapterError);
        }

        // 删除卷
        const { error: volumeError } = await supabase
          .from('novel_volumes')
          .delete()
          .eq('novel_id', novelId);

        if (volumeError) {
          console.error('删除卷失败:', volumeError);
        }

        // 删除小说
        const { error: novelError } = await supabase
          .from('novels')
          .delete()
          .eq('id', novelId)
          .eq('user_id', user.id);

        if (novelError) {
          console.error('删除小说失败:', novelError);
          throw novelError;
        }
      }

      const updatedNovels = novels.filter(novel => novel.id !== novelId);
      setNovels(updatedNovels);
      
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('小说删除成功:', novelId);
      toast.success('小说删除成功');
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
      throw error;
    }
  };

  return { createNovel, deleteNovel };
}
