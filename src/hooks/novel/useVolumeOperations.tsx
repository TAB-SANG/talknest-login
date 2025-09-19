import { Novel, NovelVolume } from '@/types/novel';
import { useToast } from '@/hooks/use-toast';

const numberToChinese = (num: number): string => {
  const chineseNumbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (num <= 10) return chineseNumbers[num - 1];
  return `第${num}`;
};

export function useVolumeOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { toast } = useToast();

  const addVolume = async (novelId: string): Promise<NovelVolume> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      const volumeNumber = novel.volumes.length + 1;
      const newVolume: NovelVolume = {
        id: crypto.randomUUID(),
        title: `第${numberToChinese(volumeNumber)}卷`,
        chapters: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: [...novel.volumes, newVolume],
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      toast({
        title: "创建成功",
        description: `已创建${newVolume.title}`,
      });

      return newVolume;
    } catch (error) {
      console.error('新建卷失败:', error);
      toast({
        title: "创建失败",
        description: "新建卷时出现错误",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateVolumeTitle = async (novelId: string, volumeId: string, title: string): Promise<void> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      const volumeIndex = novel.volumes.findIndex(v => v.id === volumeId);
      if (volumeIndex === -1) {
        throw new Error('卷不存在');
      }

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: novel.volumes.map((volume, index) => 
          index === volumeIndex 
            ? { ...volume, title, updatedAt: new Date() }
            : volume
        ),
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('更新卷标题失败:', error);
      throw error;
    }
  };

  const deleteVolume = async (novelId: string, volumeId: string): Promise<void> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      const updatedVolumes = novel.volumes.filter(v => v.id !== volumeId);
      
      // 重新排序卷的标题
      const reorderedVolumes = updatedVolumes.map((volume, index) => ({
        ...volume,
        title: volume.title.includes('第') && volume.title.includes('卷') 
          ? `第${numberToChinese(index + 1)}卷`
          : volume.title
      }));

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: reorderedVolumes,
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
      
      toast({
        title: "删除成功",
        description: "卷已删除",
      });
    } catch (error) {
      console.error('删除卷失败:', error);
      toast({
        title: "删除失败",
        description: "删除卷时出现错误",
        variant: "destructive",
      });
      throw error;
    }
  };

  const moveVolumeUp = async (novelId: string, volumeId: string): Promise<void> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      const volumeIndex = novel.volumes.findIndex(v => v.id === volumeId);
      if (volumeIndex === -1 || volumeIndex === 0) {
        return; // 无法上移
      }

      const updatedVolumes = [...novel.volumes];
      [updatedVolumes[volumeIndex - 1], updatedVolumes[volumeIndex]] = 
      [updatedVolumes[volumeIndex], updatedVolumes[volumeIndex - 1]];

      // 重新排序卷的标题
      const reorderedVolumes = updatedVolumes.map((volume, index) => ({
        ...volume,
        title: volume.title.includes('第') && volume.title.includes('卷') 
          ? `第${numberToChinese(index + 1)}卷`
          : volume.title
      }));

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: reorderedVolumes,
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('上移卷失败:', error);
      throw error;
    }
  };

  const moveVolumeDown = async (novelId: string, volumeId: string): Promise<void> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      const volumeIndex = novel.volumes.findIndex(v => v.id === volumeId);
      if (volumeIndex === -1 || volumeIndex === novel.volumes.length - 1) {
        return; // 无法下移
      }

      const updatedVolumes = [...novel.volumes];
      [updatedVolumes[volumeIndex], updatedVolumes[volumeIndex + 1]] = 
      [updatedVolumes[volumeIndex + 1], updatedVolumes[volumeIndex]];

      // 重新排序卷的标题
      const reorderedVolumes = updatedVolumes.map((volume, index) => ({
        ...volume,
        title: volume.title.includes('第') && volume.title.includes('卷') 
          ? `第${numberToChinese(index + 1)}卷`
          : volume.title
      }));

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: reorderedVolumes,
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('下移卷失败:', error);
      throw error;
    }
  };

  return {
    addVolume,
    updateVolumeTitle,
    deleteVolume,
    moveVolumeUp,
    moveVolumeDown
  };
}