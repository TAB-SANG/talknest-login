
import React from 'react';
import { MembershipCard, MembershipTier } from './MembershipCard';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Stars, Shield } from 'lucide-react';
import { useCharacterCount } from '@/hooks/useCharacterCount';
import { useMembership } from '@/hooks/useMembership';
import { AgentSelector } from './AgentSelector';
import { ReferralCodeInput } from './ReferralCodeInput';
import { useNavigate } from 'react-router-dom';

const MEMBERSHIP_TIERS: MembershipTier[] = [
{
  id: 'test',
  name: '测试套餐',
  price: 0.01,
  wordLimit: 200000, // 20万字
  isTest: true,
  features: ['每月20万字AI生成', '测试用套餐', '完整功能体验', '会员专属优先客服']
}, {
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
  const navigate = useNavigate();
  const { updateCharacterCount, loadCharacterUsage } = useCharacterCount();
  
  const {
    isProcessing, 
    setIsProcessing,
    agentCode,
    setAgentCode,
    agents,
    referralCode, 
    setReferralCode,
    validationError,
    showReferralField,
    toggleReferralField,
    validateReferralCode,
    processReferralReward
  } = useMembership(open);

  const handleSelectPlan = async (tierId: string) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    setIsProcessing(true);
    
    try {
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
      
      const selectedTier = MEMBERSHIP_TIERS.find(tier => tier.id === tierId);
      if (!selectedTier) {
        toast.error('未找到选择的会员方案');
        return;
      }

      // 计算最终价格
      const finalPrice = selectedTier.discountPercentage 
        ? selectedTier.price * (1 - selectedTier.discountPercentage / 100)
        : selectedTier.price;
      
      // 如果是测试套餐，直接模拟支付成功
      if (tierId === 'test') {
        await simulateTestPayment(selectedTier, user.id);
        return;
      }
      
      // 其他套餐跳转到微信支付页面
      navigate(`/wechat-pay?tier=${tierId}&amount=${finalPrice}`);
      onOpenChange(false);
      
    } catch (error) {
      console.error('处理支付失败:', error);
      toast.error('处理支付时出错');
    } finally {
      setIsProcessing(false);
    }
  };

  // 模拟测试支付
  const simulateTestPayment = async (tier: MembershipTier, userId: string) => {
    try {
      // 更新用户会员状态
      const vipExpiry = new Date();
      vipExpiry.setMonth(vipExpiry.getMonth() + 1);

      const { error: updateUserError } = await supabase
        .from('profiles')
        .update({
          is_vip: true,
          vip_expiry: vipExpiry.toISOString(),
          membership_tier: tier.id,
          words_quota: tier.wordLimit,
          membership_start_date: new Date().toISOString()
        })
        .eq('id', userId);

      if (updateUserError) {
        console.error('更新用户会员状态失败:', updateUserError);
        throw updateUserError;
      }

      // 处理推荐奖励
      if (showReferralField && referralCode) {
        await processReferralReward(referralCode, userId, tier.id);
      }

      // 记录模拟交易
      const { error: transactionError } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          amount: tier.price,
          membership_tier: tier.id,
          payment_method: 'SIMULATE_TEST'
        });

      if (transactionError) {
        console.error('记录交易失败:', transactionError);
      }

      toast.success('测试支付成功！会员已激活');
      onOpenChange(false);
      
      // 刷新用户数据
      await loadCharacterUsage();
      
    } catch (error) {
      console.error('模拟支付失败:', error);
      toast.error('模拟支付失败');
    }
  };
  
  const getCurrentTierId = () => {
    return user?.membershipTier || null;
  };
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[92vh] md:h-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-center gap-2">
            <Stars className="h-6 w-6 text-primary" />
            <SheetTitle className="text-2xl">会员方案</SheetTitle>
          </div>
          <SheetDescription className="text-center max-w-lg mx-auto">
            选择适合您需求的会员方案，立即提升写作效率和AI生成能力
          </SheetDescription>
        </SheetHeader>
        
        <div className="max-w-3xl mx-auto mb-6 space-y-4 bg-muted/20 p-4 rounded-lg">
          <AgentSelector 
            agentCode={agentCode}
            setAgentCode={setAgentCode}
            agents={agents}
          />
          
          <ReferralCodeInput 
            showReferralField={showReferralField}
            toggleReferralField={toggleReferralField}
            referralCode={referralCode}
            setReferralCode={setReferralCode}
            validationError={validationError}
            validateReferralCode={validateReferralCode}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-4 pb-20">
          {MEMBERSHIP_TIERS.map(tier => (
            <MembershipCard 
              key={tier.id} 
              tier={tier} 
              isActive={getCurrentTierId() === tier.id} 
              onSelectPlan={handleSelectPlan} 
              isLoading={isProcessing} 
            />
          ))}
        </div>
        
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent">
          <div className="max-w-lg mx-auto flex items-center gap-3 bg-primary/10 p-3 rounded-lg">
            <Shield className="h-5 w-5 text-primary" />
            <p className="text-sm">测试套餐为模拟支付，其他套餐使用微信支付。</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MembershipPlans;
