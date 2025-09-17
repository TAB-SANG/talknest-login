
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/types/novel';
import { supabase } from '@/integrations/supabase/client';

export function useChapterOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const addChapter = async (novelId: string, title: string, content: string): Promise<NovelChapter> => {
    try {
      // 获取当前小说的最大章节位置
      const { data: maxPositionData } = await supabase
        .from('novel_chapters')
        .select('position')
        .eq('novel_id', novelId)
        .order('position', { ascending: false })
        .limit(1);

      // 计算新章节的位置，确保从1开始连续
      const position = maxPositionData && maxPositionData.length > 0 
        ? maxPositionData[0].position + 1 
        : 1;

      // 先保存到数据库
      const { data, error } = await supabase
        .from('novel_chapters')
        .insert({
          novel_id: novelId,
          title,
          content,
          position
        })
        .select()
        .single();

      if (error) {
        console.error('数据库保存章节失败:', error);
        throw new Error('保存章节到数据库失败');
      }

      // 创建本地章节对象
      const newChapter: NovelChapter = {
        id: data.id,
        title: data.title,
        content: data.content,
        position: data.position,
        volume_id: data.volume_id,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };

      const updatedNovels = novels.map(n => 
        n.id === novelId 
          ? { ...n, chapters: [...n.chapters, newChapter], updatedAt: new Date() }
          : n
      );

      setNovels(updatedNovels);
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('章节添加成功:', { novelId, chapterId: newChapter.id, title });
      return newChapter;
    } catch (error) {
      console.error('添加章节失败:', error);
      throw error;
    }
  };

  const updateChapter = async (novelId: string, chapterId: string, title: string, content: string): Promise<void> => {
    try {
      // 先更新数据库
      const { error } = await supabase
        .from('novel_chapters')
        .update({
          title,
          content,
          updated_at: new Date().toISOString()
        })
        .eq('id', chapterId);

      if (error) {
        console.error('数据库更新章节失败:', error);
        throw new Error('更新章节到数据库失败');
      }

      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              chapters: novel.chapters.map(chapter =>
                chapter.id === chapterId
                  ? { ...chapter, title, content, updatedAt: new Date() }
                  : chapter
              ),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('章节更新成功:', { novelId, chapterId, title });
    } catch (error) {
      console.error('更新章节失败:', error);
      throw error;
    }
  };

  const deleteChapter = async (novelId: string, chapterId: string): Promise<void> => {
    try {
      // 获取要删除章节的位置
      const { data: chapterToDelete } = await supabase
        .from('novel_chapters')
        .select('position')
        .eq('id', chapterId)
        .single();

      if (!chapterToDelete) {
        throw new Error('章节不存在');
      }

      const deletedPosition = chapterToDelete.position;

      // 先从数据库删除
      const { error: deleteError } = await supabase
        .from('novel_chapters')
        .delete()
        .eq('id', chapterId);

      if (deleteError) {
        console.error('数据库删除章节失败:', deleteError);
        throw new Error('从数据库删除章节失败');
      }

      // 重新排序后续章节位置 - 先获取后续章节，然后逐个更新
      const { data: chaptersToUpdate } = await supabase
        .from('novel_chapters')
        .select('id, position')
        .eq('novel_id', novelId)
        .gt('position', deletedPosition)
        .order('position', { ascending: true });

      if (chaptersToUpdate && chaptersToUpdate.length > 0) {
        for (const chapter of chaptersToUpdate) {
          const { error: updateError } = await supabase
            .from('novel_chapters')
            .update({ position: chapter.position - 1 })
            .eq('id', chapter.id);

          if (updateError) {
            console.error('重新排序章节失败:', updateError);
            throw new Error('重新排序章节失败');
          }
        }
      }


      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              chapters: novel.chapters.filter(chapter => chapter.id !== chapterId),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('章节删除成功:', { novelId, chapterId });
    } catch (error) {
      console.error('删除章节失败:', error);
      throw error;
    }
  };

  const updateChapterTitle = async (novelId: string, chapterId: string, title: string): Promise<void> => {
    try {
      // 先更新数据库
      const { error } = await supabase
        .from('novel_chapters')
        .update({
          title,
          updated_at: new Date().toISOString()
        })
        .eq('id', chapterId);

      if (error) {
        console.error('数据库更新章节标题失败:', error);
        throw new Error('更新章节标题到数据库失败');
      }

      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              chapters: novel.chapters.map(chapter =>
                chapter.id === chapterId
                  ? { ...chapter, title, updatedAt: new Date() }
                  : chapter
              ),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('章节标题更新成功:', { novelId, chapterId, title });
    } catch (error) {
      console.error('更新章节标题失败:', error);
      throw error;
    }
  };

  return { addChapter, updateChapter, deleteChapter, updateChapterTitle };
}
