
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAi } from '@/contexts/AiContext';
import { User } from '@supabase/supabase-js';

export function useSyncOperations(novelId: string | undefined) {
  const navigate = useNavigate();
  const { currentNovel, syncToSupabase } = useAi();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncToSupabase = async (user: User | null) => {
    if (!currentNovel) {
      toast.error('小说不存在');
      return;
    }
    
    if (!user) {
      toast.error('请先登录');
      navigate('/login');
      return;
    }
    
    setIsSyncing(true);
    try {
      await syncToSupabase(currentNovel.id);
    } catch (error) {
      console.error('同步到云端失败:', error);
      toast.error('同步到云端失败');
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isSyncing,
    handleSyncToSupabase
  };
}
