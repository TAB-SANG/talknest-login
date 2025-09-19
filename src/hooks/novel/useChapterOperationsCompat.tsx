import { Novel, NovelChapter } from '@/types/novel';
import { useChapterOperations } from './useChapterOperations';
import { useChapterOrder } from './useChapterOrder';
import { migrateToVolumeStructure } from '@/utils/novelDataMigration';

/**
 * 兼容性包装器 - 支持旧的章节操作接口
 */
export function useChapterOperationsCompat(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const volumeOps = useChapterOperations(novels, setNovels);
  const volumeOrder = useChapterOrder(novels, setNovels);

  // 包装addChapter以支持3或4个参数
  const addChapter = async (...args: any[]): Promise<NovelChapter> => {
    if (args.length === 3) {
      // 旧接口：(novelId, title, content)
      const [novelId, title, content] = args;
      const novel = novels.find(n => n.id === novelId);
      if (!novel) throw new Error('小说不存在');
      
      const migratedNovel = migrateToVolumeStructure(novel);
      const volumeId = migratedNovel.volumes[0]?.id || crypto.randomUUID();
      
      return volumeOps.addChapter(novelId, volumeId, title, content);
    } else if (args.length === 4) {
      // 新接口：(novelId, volumeId, title, content)
      return volumeOps.addChapter(args[0], args[1], args[2], args[3]);
    } else {
      throw new Error('Invalid number of arguments for addChapter');
    }
  };

  // 包装moveChapterUp以支持2或3个参数
  const moveChapterUp = async (...args: any[]): Promise<void> => {
    if (args.length === 2) {
      // 旧接口：(novelId, chapterId)
      const [novelId, chapterId] = args;
      const novel = novels.find(n => n.id === novelId);
      if (!novel) throw new Error('小说不存在');
      
      const migratedNovel = migrateToVolumeStructure(novel);
      for (const volume of migratedNovel.volumes) {
        if (volume.chapters.some(c => c.id === chapterId)) {
          return volumeOrder.moveChapterUp(novelId, volume.id, chapterId);
        }
      }
      throw new Error('章节不存在');
    } else if (args.length === 3) {
      // 新接口：(novelId, volumeId, chapterId)
      return volumeOrder.moveChapterUp(args[0], args[1], args[2]);
    } else {
      throw new Error('Invalid number of arguments for moveChapterUp');
    }
  };

  // 包装moveChapterDown以支持2或3个参数
  const moveChapterDown = async (...args: any[]): Promise<void> => {
    if (args.length === 2) {
      // 旧接口：(novelId, chapterId)
      const [novelId, chapterId] = args;
      const novel = novels.find(n => n.id === novelId);
      if (!novel) throw new Error('小说不存在');
      
      const migratedNovel = migrateToVolumeStructure(novel);
      for (const volume of migratedNovel.volumes) {
        if (volume.chapters.some(c => c.id === chapterId)) {
          return volumeOrder.moveChapterDown(novelId, volume.id, chapterId);
        }
      }
      throw new Error('章节不存在');
    } else if (args.length === 3) {
      // 新接口：(novelId, volumeId, chapterId)
      return volumeOrder.moveChapterDown(args[0], args[1], args[2]);
    } else {
      throw new Error('Invalid number of arguments for moveChapterDown');
    }
  };

  return {
    addChapter: addChapter as any,
    updateChapter: volumeOps.updateChapter,
    deleteChapter: volumeOps.deleteChapter,
    moveChapterUp: moveChapterUp as any,
    moveChapterDown: moveChapterDown as any
  };
}