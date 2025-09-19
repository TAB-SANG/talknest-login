import { Novel, NovelVolume, NovelChapter } from '@/types/novel';

/**
 * 将旧的章节结构迁移到新的卷-章结构
 */
export function migrateToVolumeStructure(novel: Novel): Novel {
  // 如果已经有 volumes 结构，直接返回
  if (novel.volumes && novel.volumes.length > 0) {
    return novel;
  }

  // 如果有旧的 chapters 结构，迁移到默认的第一卷
  const legacyChapters = (novel as any).chapters || [];
  
  if (legacyChapters.length > 0) {
    const defaultVolume: NovelVolume = {
      id: crypto.randomUUID(),
      title: '第一卷',
      chapters: legacyChapters.map((chapter: any) => ({
        ...chapter,
        volumeId: crypto.randomUUID()
      })),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return {
      ...novel,
      volumes: [defaultVolume],
      // 移除旧的 chapters 属性
      chapters: undefined
    } as Novel;
  }

  // 如果没有任何章节，创建空的 volumes 数组
  return {
    ...novel,
    volumes: [],
    chapters: undefined
  } as Novel;
}

/**
 * 批量迁移小说数据
 */
export function migrateNovelsToVolumeStructure(novels: Novel[]): Novel[] {
  return novels.map(migrateToVolumeStructure);
}

/**
 * 获取小说的所有章节（兼容旧结构）
 */
export function getAllChapters(novel: Novel): NovelChapter[] {
  if (novel.volumes) {
    return novel.volumes.flatMap(volume => volume.chapters);
  }
  
  // 兼容旧结构
  return (novel as any).chapters || [];
}

/**
 * 获取章节总数
 */
export function getChapterCount(novel: Novel): number {
  return getAllChapters(novel).length;
}

/**
 * 获取总字数
 */
export function getTotalWordCount(novel: Novel): number {
  return getAllChapters(novel).reduce((total, chapter) => total + chapter.content.length, 0);
}