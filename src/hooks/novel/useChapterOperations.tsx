
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/types/novel';
import { supabase } from '@/integrations/supabase/client';

export function useChapterOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const createChapter = async (novelId: string, title: string, volumeId?: string): Promise<NovelChapter> => {
    try {
      console.log('创建章节:', { title, volumeId, novelId });
      
      // 先检查小说是否存在
      const { data: novelCheck, error: novelCheckError } = await supabase
        .from('novels')
        .select('id, user_id')
        .eq('id', novelId)
        .single();

      if (novelCheckError || !novelCheck) {
        console.error('小说不存在或无权限:', novelCheckError);
        toast.error('小说不存在或无权限访问');
        throw new Error('小说不存在或无权限访问');
      }

      // 如果指定了卷，检查卷是否存在
      if (volumeId) {
        const { data: volumeCheck, error: volumeCheckError } = await supabase
          .from('novel_volumes')
          .select('id')
          .eq('id', volumeId)
          .eq('novel_id', novelId)
          .single();

        if (volumeCheckError || !volumeCheck) {
          console.error('指定的卷不存在:', volumeCheckError);
          toast.error('指定的卷不存在');
          throw new Error('指定的卷不存在');
        }
      }
      
      // 计算新章节的位置
      let position = 1;
      
      if (volumeId) {
        // 获取该卷下章节的最大位置，每个卷内章节独立编号
        const { data: volumeChapters } = await supabase
          .from('novel_chapters')
          .select('position')
          .eq('novel_id', novelId)
          .eq('volume_id', volumeId)
          .order('position', { ascending: false })
          .limit(1);
        
        if (volumeChapters && volumeChapters.length > 0) {
          position = volumeChapters[0].position + 1;
        }
      } else {
        // 如果没有指定卷，必须指定卷，不允许创建独立章节
        throw new Error('必须指定卷，不允许创建独立章节');
      }

      const chapterTitle = `第${position}章  ${title}`;
      
      const { data, error } = await supabase
        .from('novel_chapters')
        .insert({
          novel_id: novelId,
          volume_id: volumeId,
          title: chapterTitle,
          content: '',
          position
        })
        .select()
        .single();

      if (error) {
        console.error('创建章节失败:', error);
        if (error.code === '42501') {
          toast.error('没有权限创建章节，请检查登录状态');
        } else {
          toast.error('创建章节失败');
        }
        throw new Error('创建章节失败');
      }

      const newChapter: NovelChapter = {
        id: data.id,
        title: data.title,
        content: data.content || '',
        position: data.position,
        volume_id: data.volume_id,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };

      toast.success(`创建章节成功: ${chapterTitle}`);
      return newChapter;
    } catch (error) {
      console.error('创建章节失败:', error);
      throw error;
    }
  };
  const addChapter = async (novelId: string, title: string, content: string, volumeId?: string): Promise<NovelChapter> => {
    try {
      let position = 1;
      
      if (volumeId) {
        // 如果指定了卷，获取该卷下章节的最大位置
        const { data: volumeChapters } = await supabase
          .from('novel_chapters')
          .select('position')
          .eq('novel_id', novelId)
          .eq('volume_id', volumeId)
          .order('position', { ascending: false })
          .limit(1);
        
        if (volumeChapters && volumeChapters.length > 0) {
          position = volumeChapters[0].position + 1;
        }
      } else {
        // 如果没有指定卷，则不允许创建独立章节
        throw new Error('必须指定卷，不允许创建独立章节');
      }

      // 先保存到数据库
      const { data, error } = await supabase
        .from('novel_chapters')
        .insert({
          novel_id: novelId,
          title,
          content,
          position,
          volume_id: volumeId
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
      
      // 立即保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      // 触发自定义事件通知其他组件数据已更新
      window.dispatchEvent(new CustomEvent('novelsUpdated', { 
        detail: { novels: updatedNovels } 
      }));
      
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
      // 获取章节信息以构建完整标题
      const { data: chapter } = await supabase
        .from('novel_chapters')
        .select('position, volume_id')
        .eq('id', chapterId)
        .single();

      if (!chapter) {
        throw new Error('章节不存在');
      }

      // 计算该卷内的章节序号
      const { data: volumeChapters } = await supabase
        .from('novel_chapters')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('volume_id', chapter.volume_id)
        .order('position', { ascending: true });

      const chapterIndex = volumeChapters?.findIndex(c => c.id === chapterId) || 0;
      const fullTitle = `第${chapterIndex + 1}章  ${title}`;

      // 先更新数据库
      const { error } = await supabase
        .from('novel_chapters')
        .update({
          title: fullTitle,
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
                  ? { ...chapter, title: fullTitle, updatedAt: new Date() }
                  : chapter
              ),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      
      // 保存到localStorage
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('章节标题更新成功:', { novelId, chapterId, title: fullTitle });
    } catch (error) {
      console.error('更新章节标题失败:', error);
      throw error;
    }
  };

  return { addChapter, updateChapter, deleteChapter, updateChapterTitle, createChapter };
}
