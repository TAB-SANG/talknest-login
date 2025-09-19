import { Novel, NovelChapter } from '@/types/novel';

/**
 * 兼容性助手函数 - 提供统一接口访问章节数据
 */

/**
 * 获取小说的所有章节（兼容新旧结构）
 */
export function getAllChapters(novel: Novel | {volumes?: any[]}): NovelChapter[] {
  if (!novel) return [];
  
  // 新结构：使用volumes
  if (novel.volumes && novel.volumes.length > 0) {
    return novel.volumes.flatMap(volume => volume.chapters || []);
  }
  
  // 旧结构兼容：直接访问chapters（用于还未迁移的数据）
  const legacyChapters = (novel as any).chapters;
  return legacyChapters || [];
}

/**
 * 获取章节总数
 */
export function getChapterCount(novel: Novel | {volumes?: any[]}): number {
  return getAllChapters(novel).length;
}

/**
 * 获取总字数
 */
export function getTotalWordCount(novel: Novel): number {
  return getAllChapters(novel).reduce((total, chapter) => total + (chapter.content?.length || 0), 0);
}

/**
 * 根据ID查找章节
 */
export function findChapterById(novel: Novel, chapterId: string): NovelChapter | undefined {
  return getAllChapters(novel).find(chapter => chapter.id === chapterId);
}

/**
 * 获取章节在小说中的索引
 */
export function getChapterIndex(novel: Novel, chapterId: string): number {
  return getAllChapters(novel).findIndex(chapter => chapter.id === chapterId);
}

/**
 * 获取小说的第一个卷ID（用于添加章节时）
 */
export function getFirstVolumeId(novel: Novel): string {
  if (novel.volumes && novel.volumes.length > 0) {
    return novel.volumes[0].id;
  }
  // 如果没有卷，创建一个默认卷ID
  return crypto.randomUUID();
}

/**
 * 获取章节在其卷内的索引
 */
export function getChapterIndexInVolume(novel: Novel, chapterId: string): number {
  for (const volume of novel.volumes || []) {
    const index = volume.chapters.findIndex(chapter => chapter.id === chapterId);
    if (index !== -1) {
      return index;
    }
  }
  return -1;
}

/**
 * 获取章节所属的卷ID
 */
export function getChapterVolumeId(novel: Novel, chapterId: string): string | undefined {
  for (const volume of novel.volumes || []) {
    if (volume.chapters.some(chapter => chapter.id === chapterId)) {
      return volume.id;
    }
  }
  return undefined;
}