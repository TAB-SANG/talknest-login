// 暂时空实现，避免构建错误
import { Novel } from '@/types/novel';

export function useDataMigration() {
  return {
    isLoading: false,
    migrateLocalData: async () => null,
    migrateNovel: (novel: any) => novel as Novel,
    needsMigration: () => false
  };
}