
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export interface Agent {
  code: string;
  name: string;
}

export const useMembership = (open: boolean) => {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentCode, setAgentCode] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [agents, setAgents] = useState<Array<Agent>>([]);
  const [validationError, setValidationError] = useState('');
  const [showReferralField, setShowReferralField] = useState(false);
  
  // 生成01-99的代理编码列表
  useEffect(() => {
    if (open) {
      fetchAgents();
    }
  }, [open]);
  
  const fetchAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('agent_code, display_name')
        .eq('is_agent', true);
        
      if (error) throw error;
      
      if (data && data.length > 0) {
        setAgents(data.map(agent => ({ 
          code: agent.agent_code || '', 
          name: agent.display_name || '代理' 
        })));
      } else {
        // 如果没有找到代理，生成01-99的代码列表
        const generatedAgents = [];
        for (let i = 1; i <= 99; i++) {
          const code = i.toString().padStart(2, '0');
          generatedAgents.push({
            code: code,
            name: `代理${code}`
          });
        }
        setAgents(generatedAgents);
      }
      
      // 默认选择第一个代理
      if (data && data.length > 0) {
        setAgentCode(data[0].agent_code || '01');
      } else {
        setAgentCode('01');
      }
    } catch (error) {
      console.error('获取代理列表失败:', error);
      // 生成默认的01-99代理列表
      const defaultAgents = [];
      for (let i = 1; i <= 99; i++) {
        const code = i.toString().padStart(2, '0');
        defaultAgents.push({
          code: code,
          name: `代理${code}`
        });
      }
      setAgents(defaultAgents);
      setAgentCode('01');
    }
  };
  
  // 切换是否显示推荐码输入
  const toggleReferralField = () => {
    setShowReferralField(!showReferralField);
    if (!showReferralField) {
      setReferralCode('');
    }
  };
  
  // 验证推荐码
  const validateReferralCode = async (code: string) => {
    if (!code) return true;
    
    // 不能自己推荐自己
    if (user?.userCode === code) {
      setValidationError('不能使用自己的推荐码');
      return false;
    }
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, is_vip')
        .eq('user_code', code)
        .maybeSingle();
        
      if (error) throw error;
      
      if (!data) {
        setValidationError('推荐码无效');
        return false;
      }
      
      if (!data.is_vip) {
        setValidationError('该推荐码尚未激活');
        return false;
      }
      
      setValidationError('');
      return true;
    } catch (error) {
      console.error('验证推荐码失败:', error);
      setValidationError('验证推荐码时出错');
      return false;
    }
  };
  
  // 处理推荐奖励
  const processReferralReward = async (referrerCode: string, referredId: string, membershipTier: string) => {
    try {
      // 获取推荐人ID
      const { data: referrer, error: referrerError } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_code', referrerCode)
        .maybeSingle();
        
      if (referrerError || !referrer) {
        console.error('获取推荐人信息失败:', referrerError || '推荐人不存在');
        return;
      }
      
      // 创建推荐记录
      const { error: referralError } = await supabase
        .from('referrals')
        .insert({
          referrer_id: referrer.id,
          referred_id: referredId,
          membership_tier: membershipTier,
          reward_amount: 5000 // 默认奖励5000字符
        });
        
      if (referralError) {
        console.error('创建推荐记录失败:', referralError);
        return;
      }
      
      // 为推荐人增加字符额度
      const { error: referrerUpdateError } = await (supabase.rpc as any)('add_character_quota', {
        user_id_param: referrer.id,
        amount_param: 5000
      });
      
      if (referrerUpdateError) {
        console.error('为推荐人增加字符额度失败:', referrerUpdateError);
      }
      
      // 为被推荐人增加字符额度
      const { error: referredUpdateError } = await (supabase.rpc as any)('add_character_quota', {
        user_id_param: referredId,
        amount_param: 5000
      });
      
      if (referredUpdateError) {
        console.error('为被推荐人增加字符额度失败:', referredUpdateError);
      }
      
      toast.success('已获得推荐奖励：5000字符额度');
    } catch (error) {
      console.error('处理推荐奖励失败:', error);
    }
  };
  
  return {
    isProcessing,
    setIsProcessing,
    agentCode,
    setAgentCode,
    agents,
    referralCode,
    setReferralCode,
    validationError,
    setValidationError,
    showReferralField,
    toggleReferralField,
    validateReferralCode,
    processReferralReward
  };
};
