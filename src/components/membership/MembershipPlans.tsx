import React, { useState, useEffect } from 'react';
import { MembershipCard, MembershipTier } from './MembershipCard';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { CreditCard, Stars, Shield, User, UserCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCharacterCount } from '@/hooks/useCharacterCount';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

const MEMBERSHIP_TIERS: MembershipTier[] = [{
  id: 'basic',
  name: '基础会员',
  price: 50,
  wordLimit: 100000,
  // 10万字
  features: ['每月10万字AI生成', '无限小说数量', '专属AI写作模型', '会员专属优先客服']
}, {
  id: 'premium',
  name: '高级会员',
  price: 100,
  wordLimit: 220000,
  // 22万字
  isPopular: true,
  discountPercentage: 15,
  // 15% 折扣
  features: ['每月22万字AI生成', '无限小说数量', '专属AI写作模型', '优先生成队列', '会员专属优先客服']
}, {
  id: 'ultimate',
  name: '旗舰会员',
  price: 200,
  wordLimit: 500000,
  // 50万字
  discountPercentage: 20,
  // 20% 折扣
  features: ['每月50万字AI生成', '无限小说数量', '专属AI写作模型', '最高优先生成队列', '24小时会员专享客服', '个性化AI模型调优']
}];

export interface MembershipPlansProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const MembershipPlans = ({
  open,
  onOpenChange
}: MembershipPlansProps) => {
  const { user } = useAuth();
  const { updateCharacterCount, loadCharacterUsage } = useCharacterCount();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentCode, setAgentCode] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [agents, setAgents] = useState<Array<{code: string, name: string}>>([]);
  const [validationError, setValidationError] = useState('');
  const [showReferralField, setShowReferralField] = useState(false);
  
  // 生成01-99的代理编码列表
  useEffect(() => {
    if (open) {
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
      
      fetchAgents();
    }
  }, [open]);
  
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
    
    // 不能����我推荐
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

  const handleSelectPlan = async (tierId: string) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    // 验证代理码
    if (!agentCode) {
      toast.error('请选择代理');
      return;
    }
    
    // 验证推荐码
    if (showReferralField && referralCode) {
      const isValid = await validateReferralCode(referralCode);
      if (!isValid) return;
    }
    
    setIsProcessing(true);
    try {
      // 模拟支付过程 - 实际项目中应该重定向到支付页面
      // 在实际场景中，这里应该跳转到支付网关（如支付宝、微信支付等）
      // 支付成功后，由支付回调更新会员状态

      await new Promise(resolve => setTimeout(resolve, 1500)); // 模拟网络请求

      const selectedTier = MEMBERSHIP_TIERS.find(tier => tier.id === tierId);
      if (!selectedTier) {
        throw new Error('未找到选择的会员方案');
      }
      
      const vipExpiry = new Date();
      vipExpiry.setMonth(vipExpiry.getMonth() + 1); // 设置过期时间为1个月后
      
      // 记录交易
      const { data: transactionData, error: transactionError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          amount: selectedTier.price,
          membership_tier: tierId,
          agent_code: agentCode,
          referral_code: showReferralField ? referralCode : null
        })
        .select();
        
      if (transactionError) throw transactionError;

      // 更新用户资料
      const { error } = await supabase.auth.updateUser({
        data: {
          is_vip: true,
          vip_expiry: vipExpiry.toISOString(),
          membership_tier: tierId,
          words_quota: selectedTier.wordLimit
        }
      });
      
      if (error) throw error;

      // 更新数据库中的信息
      const { error: profileError } = await supabase.from('profiles').update({
        is_vip: true,
        vip_expiry: vipExpiry.toISOString(),
        membership_tier: tierId,
        words_quota: selectedTier.wordLimit,
        membership_start_date: new Date().toISOString()
      }).eq('id', user.id);
      
      if (profileError) throw profileError;
      
      // 处理推荐奖励
      if (showReferralField && referralCode) {
        await processReferralReward(referralCode, user.id, tierId);
      }
      
      toast.success('会员方案更新成功！');
      loadCharacterUsage(); // 重新加载字符使用情况
      onOpenChange(false);
    } catch (error) {
      console.error('更新会员失败:', error);
      toast.error('更新会员失败，请重试');
    } finally {
      setIsProcessing(false);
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
  
  const getCurrentTierId = () => {
    return user?.membershipTier || null;
  };
  
  return <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[92vh] md:h-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-center gap-2">
            <Stars className="h-6 w-6 text-primary" />
            <SheetTitle className="text-2xl">会员方案</SheetTitle>
          </div>
          <SheetDescription className="text-center max-w-lg mx-auto">
            选择适合您需求的会员方案，立��提升写作效率和AI生成能力
          </SheetDescription>
        </SheetHeader>
        
        <div className="max-w-3xl mx-auto mb-6 space-y-4 bg-muted/20 p-4 rounded-lg">
          <div>
            <Label htmlFor="agent-select">选择代理 <span className="text-red-500">*</span></Label>
            <Select value={agentCode} onValueChange={setAgentCode} required>
              <SelectTrigger id="agent-select" className="mt-1">
                <SelectValue placeholder="选择代理" />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {agents.map((agent) => (
                  <SelectItem key={agent.code} value={agent.code}>
                    {agent.name} ({agent.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="referral-code">推荐码 (可选)</Label>
              <button 
                type="button"
                onClick={toggleReferralField}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                {showReferralField ? '隐藏' : '添加推荐码'}
                <UserCheck className={`h-3 w-3 ${showReferralField ? 'text-green-500' : 'text-primary'}`} />
              </button>
            </div>
            
            {showReferralField && (
              <div className="mt-1">
                <Input
                  id="referral-code"
                  placeholder="输入5位推荐码，获得5000字奖励"
                  value={referralCode}
                  onChange={(e) => {
                    setReferralCode(e.target.value);
                    setValidationError('');
                  }}
                  onBlur={() => referralCode && validateReferralCode(referralCode)}
                  className={validationError ? 'border-red-500' : ''}
                />
                {validationError && (
                  <p className="text-xs text-red-500 mt-1">{validationError}</p>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 pb-20">
          {MEMBERSHIP_TIERS.map(tier => <MembershipCard key={tier.id} tier={tier} isActive={getCurrentTierId() === tier.id} onSelectPlan={handleSelectPlan} isLoading={isProcessing} />)}
        </div>
        
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent">
          <div className="max-w-lg mx-auto flex items-center gap-3 bg-primary/10 p-3 rounded-lg">
            <Shield className="h-5 w-5 text-primary" />
            <p className="text-sm">付款安全由微信支付提供保障。
          </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>;
};

export default MembershipPlans;
