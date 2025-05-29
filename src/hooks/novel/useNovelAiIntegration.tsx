
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { NovelSyncService } from '@/services/NovelSyncService';

export function useNovelAiIntegration(
  novels: Novel[], 
  mergeNovels: (cloudNovels: Novel[]) => Novel[]
) {
  const { user } = useAuth();

  const syncToSupabase = async (novelId: string) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    const novel = novels.find(n => n.id === novelId);
    if (!novel) {
      toast.error('小说不存在');
      return;
    }

    try {
      const syncService = new NovelSyncService(user.id);
      await syncService.syncNovelToSupabase(novel);
      toast.success('同步到云端成功');
    } catch (error) {
      console.error('同步到Supabase失败:', error);
      toast.error('同步到云端失败');
      throw error;
    }
  };

  const loadFromSupabase = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      const syncService = new NovelSyncService(user.id);
      const loadedNovels = await syncService.loadNovelsFromSupabase();
      
      if (loadedNovels.length === 0) {
        console.info('从云端加载的小说数据为空，保留本地数据');
        return;
      }

      const mergedResult = mergeNovels(loadedNovels);
      console.info(`合并后的小说库包含 ${mergedResult.length} 本小说`);
      
      toast.success('从云端加载成功');
    } catch (error) {
      console.error('从Supabase加载失败:', error);
      toast.error('从云端加载失败');
      throw error;
    }
  };

  return {
    syncToSupabase,
    loadFromSupabase,
    isLoggedIn: !!user,
  };
}
