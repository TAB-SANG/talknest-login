
import { Novel } from '@/types/novel';

// ID迁移函数
export function migrateToUuidFormat(novels: Novel[]): Novel[] {
  return novels.map(novel => {
    // 检查是否已经是UUID格式（36个字符，包含4个连字符）
    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(novel.id);
    
    if (!isValidUuid) {
      console.info(`迁移小说ID: ${novel.id} -> 新UUID`);
      return {
        ...novel,
        id: crypto.randomUUID(), // 生成新的UUID
        chapters: novel.chapters.map(chapter => {
          const isChapterUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(chapter.id);
          if (!isChapterUuid) {
            return {
              ...chapter,
              id: crypto.randomUUID() // 生成新的UUID
            };
          }
          return chapter;
        })
      };
    }
    
    // 检查章节ID
    return {
      ...novel,
      chapters: novel.chapters.map(chapter => {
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
    };
  });
}
