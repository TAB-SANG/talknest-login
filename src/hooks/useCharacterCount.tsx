
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { CharacterUsage, isCharacterUsage } from '@/types/supabase-extensions';

export function useCharacterCount() {
  const { user } = useAuth();
  const [totalCharacters, setTotalCharacters] = useState(0);
  const [totalUsage, setTotalUsage] = useState(0);
  const [characterLimit, setCharacterLimit] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLimitExceeded, setIsLimitExceeded] = useState(false);

  // 加载用户的字符使用统计信息
  const loadCharacterUsage = async () => {
    if (!user) {
      setTotalCharacters(0);
      setTotalUsage(0);
      setCharacterLimit(10000); // 默认限制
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

      // 获取用户的字符使用统计
      // 使用类型断言，因为character_usage表尚未在Supabase类型定义中
      const { data: usageData, error: usageError } = await supabase
        .from('character_usage' as any)
        .select('total_characters')
        .eq('user_id', user.id)
        .maybeSingle();
        
      if (usageError && usageError.code !== 'PGRST116') throw usageError;

      const limit = profile?.words_quota || 10000;
      // 若找不到记录则默认为0
      const usage = usageData ? Number((usageData as any).total_characters) || 0 : 0;
      
      setCharacterLimit(limit);
      setTotalCharacters(usage);
      setTotalUsage(Math.round((usage / limit) * 100));
      setIsLimitExceeded(usage >= limit);
      
    } catch (error) {
      console.error('加载字符使用统计失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 更新字符使用统计
  const updateCharacterCount = async (newCharacters: number) => {
    if (!user) return;
    
    const updatedTotal = totalCharacters + newCharacters;
    setTotalCharacters(updatedTotal);
    setTotalUsage(Math.round((updatedTotal / characterLimit) * 100));
    setIsLimitExceeded(updatedTotal >= characterLimit);

    try {
      // 使用类型断言，因为character_usage表尚未在Supabase类型定义中
      const { error } = await supabase
        .from('character_usage' as any)
        .upsert({
          user_id: user.id,
          total_characters: updatedTotal,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('更新字符使用统计失败:', error);
    }
  };

  // 检查是否超出限制
  const checkLimit = (additionalCharacters: number = 0): boolean => {
    return totalCharacters + additionalCharacters >= characterLimit;
  };

  // 初始加载
  useEffect(() => {
    loadCharacterUsage();
  }, [user]);

  return {
    totalCharacters,
    totalUsage,
    characterLimit,
    isLoading,
    isLimitExceeded,
    updateCharacterCount,
    checkLimit,
    loadCharacterUsage
  };
}
