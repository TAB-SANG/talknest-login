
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
      console.log('开始手动上传小说到云端:', novel.title);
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
      console.log('开始手动从云端加载小说...');
      const syncService = new NovelSyncService(user.id);
      const loadedNovels = await syncService.loadNovelsFromSupabase();
      
      if (loadedNovels.length === 0) {
        console.info('从云端加载的小说数据为空，保留本地数据');
        toast.info('云端没有找到小说数据');
        return;
      }

      // 严格过滤，确保只加载真正的小说数据
      const validNovels = loadedNovels.filter(novel => {
        const isValid = novel && 
                       typeof novel === 'object' && 
                       novel.id && 
                       novel.title && 
                       Array.isArray(novel.chapters) &&
                       !novel.isGeneratedOutline &&
                       !novel.outlineContent &&
                       !novel.rules;
        
        if (!isValid && novel) {
          console.log('过滤掉非小说数据:', novel.title || novel.id);
        }
        
        return isValid;
      });

      if (validNovels.length === 0) {
        toast.error('云端数据中没有找到有效的小说');
        return;
      }

      const mergedResult = mergeNovels(validNovels);
      console.info(`合并后的小说库包含 ${mergedResult.length} 本小说`);
      
      toast.success(`从云端加载成功，共 ${validNovels.length} 本小说`);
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
