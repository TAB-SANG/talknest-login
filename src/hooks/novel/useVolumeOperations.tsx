import { toast } from 'sonner';
import { Novel, NovelVolume } from '@/types/novel';

export function useVolumeOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const addVolume = async (novelId: string, title: string): Promise<NovelVolume> => {
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      const newVolume: NovelVolume = {
        id: crypto.randomUUID(),
        title,
        chapters: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedNovels = novels.map(n => 
        n.id === novelId 
          ? { ...n, volumes: [...n.volumes, newVolume], updatedAt: new Date() }
          : n
      );

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('卷添加成功:', { novelId, volumeId: newVolume.id, title });
      return newVolume;
    } catch (error) {
      console.error('添加卷失败:', error);
      throw error;
    }
  };

  const updateVolume = async (novelId: string, volumeId: string, title: string): Promise<void> => {
    try {
      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              volumes: novel.volumes.map(volume =>
                volume.id === volumeId
                  ? { ...volume, title, updatedAt: new Date() }
                  : volume
              ),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('卷更新成功:', { novelId, volumeId, title });
    } catch (error) {
      console.error('更新卷失败:', error);
      throw error;
    }
  };

  const deleteVolume = async (novelId: string, volumeId: string): Promise<void> => {
    try {
      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              volumes: novel.volumes.filter(volume => volume.id !== volumeId),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      console.info('卷删除成功:', { novelId, volumeId });
    } catch (error) {
      console.error('删除卷失败:', error);
      throw error;
    }
  };

  const moveVolumeUp = async (novelId: string, volumeId: string): Promise<void> => {
    try {
      if (!novelId || !volumeId) {
        throw new Error('小说ID或卷ID不能为空');
      }

      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        const volumes = [...novel.volumes];
        const index = volumes.findIndex(volume => volume.id === volumeId);
        
        if (index <= 0) return novel; // 如果是第一卷，无法上移
        
        // 交换位置
        [volumes[index], volumes[index - 1]] = [volumes[index - 1], volumes[index]];
        
        return {
          ...novel,
          volumes,
          updatedAt: new Date()
        };
      }));
      
      return Promise.resolve();
    } catch (error) {
      console.error('上移卷失败:', error);
      toast.error('上移卷失败');
      return Promise.reject(error);
    }
  };

  const moveVolumeDown = async (novelId: string, volumeId: string): Promise<void> => {
    try {
      if (!novelId || !volumeId) {
        throw new Error('小说ID或卷ID不能为空');
      }

      setNovels(prev => prev.map(novel => {
        if (novel.id !== novelId) return novel;
        
        const volumes = [...novel.volumes];
        const index = volumes.findIndex(volume => volume.id === volumeId);
        
        if (index < 0 || index >= volumes.length - 1) return novel; // 如果是最后一卷，无法下移
        
        // 交换位置
        [volumes[index], volumes[index + 1]] = [volumes[index + 1], volumes[index]];
        
        return {
          ...novel,
          volumes,
          updatedAt: new Date()
        };
      }));
      
      return Promise.resolve();
    } catch (error) {
      console.error('下移卷失败:', error);
      toast.error('下移卷失败');
      return Promise.reject(error);
    }
  };

  return {
    addVolume,
    updateVolume,
    deleteVolume,
    moveVolumeUp,
    moveVolumeDown
  };
}