
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useAdminCheck } from './useAdminCheck';
import { tokenRefreshService } from '@/services/TokenRefreshService';

export function useTokenCount() {
  const { user } = useAuth();
  const { isAdmin } = useAdminCheck();
  const [totalTokens, setTotalTokens] = useState(0);
  const [totalUsage, setTotalUsage] = useState(0);
  const [tokenLimit, setTokenLimit] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLimitExceeded, setIsLimitExceeded] = useState(false);

  // 加载用户的token使用统计信息
  const loadTokenUsage = useCallback(async () => {
    if (!user) {
      setTotalTokens(0);
      setTotalUsage(0);
      setTokenLimit(10000);
      return;
    }

    setIsLoading(true);
    try {
      // 获取用户资料
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('words_quota')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      // 获取用户的token使用统计
      const { data: usageData, error: usageError } = await supabase
        .from('token_usage')
        .select('total_tokens')
        .eq('user_id', user.id)
        .maybeSingle();
        
      if (usageError && usageError.code !== 'PGRST116') throw usageError;

      const limit = profile?.words_quota || 10000;
      const usage = usageData ? Number(usageData.total_tokens) || 0 : 0;
      
      const percentage = Math.round((usage / limit) * 100);
      const exceeded = !isAdmin && usage >= limit;
      
      setTokenLimit(limit);
      setTotalTokens(usage);
      setTotalUsage(percentage);
      setIsLimitExceeded(exceeded);
      
      // 通知所有监听器
      tokenRefreshService.notifyListeners({
        totalTokens: usage,
        tokenLimit: limit,
        totalUsage: percentage,
        isLimitExceeded: exceeded
      });
      
      console.log('✅ Token使用量已更新:', { usage, limit, percentage });
      
    } catch (error) {
      console.error('❌ 加载token使用统计失败:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, isAdmin]);

  // 更新token使用统计
  const updateTokenCount = async (newTokens: number) => {
    if (!user) return;
    
    const updatedTotal = totalTokens + newTokens;
    setTotalTokens(updatedTotal);
    setTotalUsage(Math.round((updatedTotal / tokenLimit) * 100));
    // 管理员账号不受token限制
    setIsLimitExceeded(!isAdmin && updatedTotal >= tokenLimit);

    try {
      const { error } = await supabase
        .from('token_usage')
        .upsert({
          user_id: user.id,
          total_tokens: updatedTotal,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;
    } catch (error) {
      console.error('更新token使用统计失败:', error);
    }
  };

  // 检查是否超出限制
  const checkLimit = (additionalTokens: number = 0): boolean => {
    // 管理员账号不受token限制
    if (isAdmin) return false;
    return totalTokens + additionalTokens >= tokenLimit;
  };

  // 初始加载和注册全局刷新服务
  useEffect(() => {
    if (!user) return;

    // 首次加载
    loadTokenUsage();
    
    // 注册到全局刷新服务（只注册一次刷新回调）
    tokenRefreshService.setRefreshCallback(loadTokenUsage);
    
    // 订阅token更新通知
    const unsubscribe = tokenRefreshService.subscribe((data) => {
      setTotalTokens(data.totalTokens);
      setTokenLimit(data.tokenLimit);
      setTotalUsage(data.totalUsage);
      setIsLimitExceeded(data.isLimitExceeded);
    });

    return unsubscribe;
  }, [user, loadTokenUsage]);

  // 监听AI操作完成事件，立即刷新
  useEffect(() => {
    const handleAIComplete = () => {
      console.log('🎯 检测到AI操作完成，立即刷新token使用量');
      tokenRefreshService.refresh();
    };

    window.addEventListener('ai-operation-complete', handleAIComplete);
    
    return () => {
      window.removeEventListener('ai-operation-complete', handleAIComplete);
    };
  }, []);

  return {
    totalTokens,
    totalUsage,
    tokenLimit,
    isLoading,
    isLimitExceeded,
    updateTokenCount,
    checkLimit,
    loadTokenUsage
  };
}
