import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export interface NovelVolume {
  id: string;
  novel_id: string;
  title: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export function useVolumeOperations(novelId: string) {
  const createVolume = async (title: string): Promise<NovelVolume> => {
    try {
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

      // 获取当前卷的数量来设置位置，优化性能
      const { count } = await supabase
        .from('novel_volumes')
        .select('*', { count: 'exact', head: true })
        .eq('novel_id', novelId);

      const position = (count || 0) + 1;
      const fullTitle = `第${position}卷  ${title}`;

      const { data, error } = await supabase
        .from('novel_volumes')
        .insert({
          novel_id: novelId,
          title: fullTitle,
          position
        })
        .select()
        .single();

      if (error) {
        console.error('创建卷失败:', error);
        if (error.code === '42501') {
          toast.error('没有权限创建卷，请检查登录状态');
        } else {
          toast.error('创建卷失败');
        }
        throw new Error('创建卷失败');
      }

      toast.success(`创建卷成功: ${fullTitle}`);
      return data;
    } catch (error) {
      console.error('创建卷失败:', error);
      throw error;
    }
  };

  const updateVolumeTitle = async (volumeId: string, title: string): Promise<void> => {
    try {
      // 获取卷的位置信息以构建完整标题
      const { data: volume } = await supabase
        .from('novel_volumes')
        .select('position')
        .eq('id', volumeId)
        .single();

      if (!volume) {
        throw new Error('卷不存在');
      }

      const fullTitle = `第${volume.position}卷  ${title}`;
      
      const { error } = await supabase
        .from('novel_volumes')
        .update({ title: fullTitle })
        .eq('id', volumeId);

      if (error) {
        console.error('更新卷标题失败:', error);
        throw new Error('更新卷标题失败');
      }
    } catch (error) {
      console.error('更新卷标题失败:', error);
      throw error;
    }
  };

  const deleteVolume = async (volumeId: string): Promise<void> => {
    try {
      // 检查是否有章节属于这个卷
      const { data: chapters } = await supabase
        .from('novel_chapters')
        .select('id')
        .eq('volume_id', volumeId);

      if (chapters && chapters.length > 0) {
        throw new Error('该卷下还有章节，请先删除或移动章节');
      }

      // 获取要删除卷的位置
      const { data: volumeToDelete } = await supabase
        .from('novel_volumes')
        .select('position')
        .eq('id', volumeId)
        .single();

      if (!volumeToDelete) {
        throw new Error('卷不存在');
      }

      const deletedPosition = volumeToDelete.position;

      // 删除卷
      const { error: deleteError } = await supabase
        .from('novel_volumes')
        .delete()
        .eq('id', volumeId);

      if (deleteError) {
        console.error('删除卷失败:', deleteError);
        throw new Error('删除卷失败');
      }

      // 重新排序后续卷的位置 - 先获取后续卷，然后逐个更新
      const { data: volumesToUpdate } = await supabase
        .from('novel_volumes')
        .select('id, position')
        .eq('novel_id', novelId)
        .gt('position', deletedPosition)
        .order('position', { ascending: true });

      if (volumesToUpdate && volumesToUpdate.length > 0) {
        for (const volume of volumesToUpdate) {
          const { error: updateError } = await supabase
            .from('novel_volumes')
            .update({ position: volume.position - 1 })
            .eq('id', volume.id);

          if (updateError) {
            console.error('重新排序卷失败:', updateError);
            throw new Error('重新排序卷失败');
          }
        }
      }

    } catch (error) {
      console.error('删除卷失败:', error);
      throw error;
    }
  };

  const getVolumes = async (): Promise<NovelVolume[]> => {
    try {
      const { data, error } = await supabase
        .from('novel_volumes')
        .select('*')
        .eq('novel_id', novelId)
        .order('position', { ascending: true });

      if (error) {
        console.error('获取卷列表失败:', error);
        throw new Error('获取卷列表失败');
      }

      return data || [];
    } catch (error) {
      console.error('获取卷列表失败:', error);
      throw error;
    }
  };

  const moveVolumeUp = async (volumeId: string): Promise<void> => {
    try {
      // 获取当前卷的位置
      const { data: currentVolume } = await supabase
        .from('novel_volumes')
        .select('position')
        .eq('id', volumeId)
        .single();

      if (!currentVolume || currentVolume.position <= 1) {
        throw new Error('已经是第一卷');
      }

      // 获取前一卷
      const { data: prevVolume } = await supabase
        .from('novel_volumes')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('position', currentVolume.position - 1)
        .single();

      if (!prevVolume) {
        throw new Error('未找到前一卷');
      }

      // 交换位置
      await supabase
        .from('novel_volumes')
        .update({ position: prevVolume.position })
        .eq('id', volumeId);

      await supabase
        .from('novel_volumes')
        .update({ position: currentVolume.position })
        .eq('id', prevVolume.id);

    } catch (error) {
      console.error('上移卷失败:', error);
      throw error;
    }
  };

  const moveVolumeDown = async (volumeId: string): Promise<void> => {
    try {
      // 获取当前卷的位置
      const { data: currentVolume } = await supabase
        .from('novel_volumes')
        .select('position')
        .eq('id', volumeId)
        .single();

      if (!currentVolume) {
        throw new Error('卷不存在');
      }

      // 获取下一卷
      const { data: nextVolume } = await supabase
        .from('novel_volumes')
        .select('id, position')
        .eq('novel_id', novelId)
        .eq('position', currentVolume.position + 1)
        .single();

      if (!nextVolume) {
        throw new Error('已经是最后一卷');
      }

      // 交换位置
      await supabase
        .from('novel_volumes')
        .update({ position: nextVolume.position })
        .eq('id', volumeId);

      await supabase
        .from('novel_volumes')
        .update({ position: currentVolume.position })
        .eq('id', nextVolume.id);

    } catch (error) {
      console.error('下移卷失败:', error);
      throw error;
    }
  };

  return {
    createVolume,
    updateVolumeTitle,
    deleteVolume,
    getVolumes,
    moveVolumeUp,
    moveVolumeDown
  };
}