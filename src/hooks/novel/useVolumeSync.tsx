import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { NovelVolume } from '@/hooks/novel/useVolumeOperations';

export function useVolumeSync(
  novelId: string | undefined,
  setVolumes: React.Dispatch<React.SetStateAction<NovelVolume[]>>
) {
  // 从数据库同步卷数据
  const syncVolumesFromDatabase = async (novelId: string) => {
    try {
      const { data: volumesData, error } = await supabase
        .from('novel_volumes')
        .select('*')
        .eq('novel_id', novelId)
        .order('position', { ascending: true });

      if (error) {
        console.error('同步卷数据失败:', error);
        return;
      }

      if (volumesData) {
        setVolumes(volumesData);
        console.info('卷数据同步成功:', { novelId, volumes: volumesData.length });
      }
    } catch (error) {
      console.error('同步卷数据异常:', error);
    }
  };

  // 当novelId变化时同步数据
  useEffect(() => {
    if (novelId) {
      syncVolumesFromDatabase(novelId);
    }
  }, [novelId]);

  return {
    syncVolumesFromDatabase
  };
}