
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { estimateTokenCount, calculateAPITokens, checkTokenLimit, formatTokenCount } from '@/utils/tokenCalculator';

interface TokenUsage {
  total_input_tokens: number;
  total_output_tokens: number;
  total_cost_usd: number;
  daily_tokens: number;
  daily_limit: number;
  monthly_tokens: number;
  monthly_limit: number;
}

export function useTokenTracking() {
  const { user } = useAuth();
  const [tokenUsage, setTokenUsage] = useState<TokenUsage>({
    total_input_tokens: 0,
    total_output_tokens: 0,
    total_cost_usd: 0,
    daily_tokens: 0,
    daily_limit: 50000, // 5万token日限制
    monthly_tokens: 0,
    monthly_limit: 1000000, // 100万token月限制
  });
  const [isLoading, setIsLoading] = useState(false);

  // 加载用户token使用情况
  const loadTokenUsage = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // 这里可以从数据库加载真实的token使用数据
      // 暂时使用character_usage表作为基础，后续可以创建专门的token_usage表
      const { data: usage } = await supabase
        .from('character_usage')
        .select('total_characters')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (usage) {
        // 将字符数转换为粗略的token估算（作为临时方案）
        const estimatedTokens = Math.ceil(usage.total_characters * 0.7); // 假设1字符≈0.7token
        
        setTokenUsage(prev => ({
          ...prev,
          monthly_tokens: estimatedTokens,
          daily_tokens: Math.min(estimatedTokens, prev.daily_limit)
        }));
      }
    } catch (error) {
      console.error('加载token使用情况失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 记录API调用的token使用
  const recordTokenUsage = async (input: string, output: string, systemPrompt?: string) => {
    if (!user) return;
    
    const tokenStats = calculateAPITokens(input, output, systemPrompt);
    
    console.log('Token使用统计:', {
      输入tokens: tokenStats.inputTokens,
      输出tokens: tokenStats.outputTokens,
      总tokens: tokenStats.totalTokens,
      预估费用: `$${tokenStats.estimatedCost.toFixed(6)}`
    });
    
    // 更新本地状态
    setTokenUsage(prev => ({
      ...prev,
      total_input_tokens: prev.total_input_tokens + tokenStats.inputTokens,
      total_output_tokens: prev.total_output_tokens + tokenStats.outputTokens,
      total_cost_usd: prev.total_cost_usd + tokenStats.estimatedCost,
      daily_tokens: prev.daily_tokens + tokenStats.totalTokens,
      monthly_tokens: prev.monthly_tokens + tokenStats.totalTokens
    }));
    
    // 检查是否接近限制
    const dailyCheck = checkTokenLimit(
      tokenUsage.daily_tokens + tokenStats.totalTokens, 
      tokenUsage.daily_limit
    );
    
    const monthlyCheck = checkTokenLimit(
      tokenUsage.monthly_tokens + tokenStats.totalTokens, 
      tokenUsage.monthly_limit
    );
    
    // 警告用户
    if (dailyCheck.isLimit) {
      toast.error('您今日的token使用量已达上限，请明天再试');
      return false;
    } else if (dailyCheck.isWarning) {
      toast.warning(`您今日token使用量已达${(dailyCheck.percentage * 100).toFixed(0)}%，请注意控制使用`);
    }
    
    if (monthlyCheck.isLimit) {
      toast.error('您本月的token使用量已达上限，请升级套餐或等待下月重置');
      return false;
    } else if (monthlyCheck.isWarning) {
      toast.warning(`您本月token使用量已达${(monthlyCheck.percentage * 100).toFixed(0)}%`);
    }
    
    // TODO: 这里可以将详细的token使用记录保存到数据库
    // 暂时使用现有的character_usage表
    try {
      const newTotal = tokenUsage.monthly_tokens + tokenStats.totalTokens;
      await supabase
        .from('character_usage')
        .upsert({
          user_id: user.id,
          total_characters: Math.ceil(newTotal / 0.7), // 转回字符数
          updated_at: new Date().toISOString()
        });
    } catch (error) {
      console.error('保存token使用记录失败:', error);
    }
    
    return true; // 允许继续
  };

  // 检查是否可以进行API调用
  const checkBeforeAPICall = (estimatedTokens: number): boolean => {
    const dailyCheck = checkTokenLimit(tokenUsage.daily_tokens + estimatedTokens, tokenUsage.daily_limit);
    const monthlyCheck = checkTokenLimit(tokenUsage.monthly_tokens + estimatedTokens, tokenUsage.monthly_limit);
    
    if (dailyCheck.isLimit || monthlyCheck.isLimit) {
      toast.error('Token使用量已达限制，无法进行此操作');
      return false;
    }
    
    return true;
  };

  // 获取使用统计信息
  const getUsageStats = () => {
    const dailyCheck = checkTokenLimit(tokenUsage.daily_tokens, tokenUsage.daily_limit);
    const monthlyCheck = checkTokenLimit(tokenUsage.monthly_tokens, tokenUsage.monthly_limit);
    
    return {
      daily: {
        used: tokenUsage.daily_tokens,
        limit: tokenUsage.daily_limit,
        percentage: dailyCheck.percentage,
        remaining: dailyCheck.remainingTokens,
        formattedUsed: formatTokenCount(tokenUsage.daily_tokens),
        formattedRemaining: formatTokenCount(dailyCheck.remainingTokens)
      },
      monthly: {
        used: tokenUsage.monthly_tokens,
        limit: tokenUsage.monthly_limit,
        percentage: monthlyCheck.percentage,
        remaining: monthlyCheck.remainingTokens,
        formattedUsed: formatTokenCount(tokenUsage.monthly_tokens),
        formattedRemaining: formatTokenCount(monthlyCheck.remainingTokens)
      },
      cost: {
        total: tokenUsage.total_cost_usd,
        formatted: `$${tokenUsage.total_cost_usd.toFixed(4)}`
      }
    };
  };

  useEffect(() => {
    loadTokenUsage();
  }, [user]);

  return {
    tokenUsage,
    isLoading,
    recordTokenUsage,
    checkBeforeAPICall,
    getUsageStats,
    loadTokenUsage
  };
}
