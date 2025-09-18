import { Novel, NovelVolume, NovelChapter } from '@/types/novel';

// 数据迁移函数：将旧的 chapters 结构迁移为新的 volumes 结构
export function migrateNovelStructure(novels: any[]): Novel[] {
  return novels.map(novel => {
    // 如果已经是新结构，直接返回
    if (novel.volumes && !novel.chapters) {
      return novel as Novel;
    }
    
    // 如果是旧结构，进行迁移
    if (novel.chapters && !novel.volumes) {
      // 创建默认卷
      const defaultVolume: NovelVolume = {
        id: crypto.randomUUID(),
        title: '第一卷',
        chapters: novel.chapters.map((chapter: any) => ({
          ...chapter,
          volumeId: crypto.randomUUID() // 添加 volumeId
        })),
        createdAt: new Date(novel.createdAt),
        updatedAt: new Date()
      };

      // 更新卷中的章节的 volumeId
      defaultVolume.chapters = defaultVolume.chapters.map(chapter => ({
        ...chapter,
        volumeId: defaultVolume.id
      }));

      return {
        ...novel,
        volumes: [defaultVolume],
        // 移除旧的 chapters 属性
        chapters: undefined
      } as Novel;
    }
    
    // 如果既没有 chapters 也没有 volumes，创建空的 volumes
    return {
      ...novel,
      volumes: []
    } as Novel;
  });
}

// 获取所有章节的辅助函数
export function getAllChapters(novel: Novel): NovelChapter[] {
  return novel.volumes.flatMap(volume => volume.chapters);
}

// 通过章节ID查找章节所在的卷
export function findVolumeByChapterId(novel: Novel, chapterId: string): NovelVolume | null {
  return novel.volumes.find(volume => 
    volume.chapters.some(chapter => chapter.id === chapterId)
  ) || null;
}