
import { Novel, NovelVolume } from '@/types/novel';

// 将旧的章节结构迁移到新的卷-章结构
export function migrateToVolumeStructure(novel: Novel): Novel {
  // 如果已经有 volumes 结构，直接返回
  if (novel.volumes && novel.volumes.length > 0) {
    return novel;
  }

  // 如果有旧的 chapters 结构，迁移到默认的第一卷
  const legacyChapters = (novel as any).chapters || [];
  
  if (legacyChapters.length > 0) {
    const defaultVolumeId = crypto.randomUUID();
    const defaultVolume: NovelVolume = {
      id: defaultVolumeId,
      title: '第一卷',
      chapters: legacyChapters.map((chapter: any) => ({
        ...chapter,
        volumeId: defaultVolumeId
      })),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return {
      ...novel,
      volumes: [defaultVolume]
    } as Novel;
  }

  // 如果没有任何章节，创建空的 volumes 数组
  return {
    ...novel,
    volumes: []
  } as Novel;
}

// ID迁移函数
export function migrateToUuidFormat(novels: Novel[]): Novel[] {
  return novels.map(novel => {
    // 先迁移到卷结构
    const migratedNovel = migrateToVolumeStructure(novel);
    
    // 检查是否已经是UUID格式（36个字符，包含4个连字符）
    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(migratedNovel.id);
    
    if (!isValidUuid) {
      console.info(`迁移小说ID: ${migratedNovel.id} -> 新UUID`);
      return {
        ...migratedNovel,
        id: crypto.randomUUID(), // 生成新的UUID
        volumes: migratedNovel.volumes.map(volume => ({
          ...volume,
          chapters: volume.chapters.map(chapter => {
            const isChapterUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chapter.id);
            if (!isChapterUuid) {
              return {
                ...chapter,
                id: crypto.randomUUID() // 生成新的UUID
              };
            }
            return chapter;
          })
        }))
      };
    }
    
    // 检查章节ID
    return {
      ...migratedNovel,
      volumes: migratedNovel.volumes.map(volume => ({
        ...volume,
        chapters: volume.chapters.map(chapter => {
          const isChapterUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chapter.id);
          if (!isChapterUuid) {
            console.info(`迁移章节ID: ${chapter.id} -> 新UUID`);
            return {
              ...chapter,
              id: crypto.randomUUID()
            };
          }
          return chapter;
        })
      }))
    };
  });
}
