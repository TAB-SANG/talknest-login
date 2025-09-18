import { Novel, NovelChapter } from '@/types/novel';

// 临时适配器函数，为了兼容旧的 chapters 接口
export function getNovelChapters(novel: Novel): NovelChapter[] {
  // 如果是新结构（有 volumes），返回所有卷的章节
  if (novel.volumes) {
    return novel.volumes.flatMap(volume => volume.chapters);
  }
  
  // 如果是旧结构（有 chapters），直接返回
  if ((novel as any).chapters) {
    return (novel as any).chapters;
  }
  
  // 默认返回空数组
  return [];
}

// 为 Novel 类型添加临时的 chapters 属性兼容
export interface CompatibleNovel extends Novel {
  chapters?: NovelChapter[];
}

// 转换函数
export function makeNovelCompatible(novel: Novel): CompatibleNovel {
  return {
    ...novel,
    chapters: getNovelChapters(novel)
  };
}