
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
  price: 0.01, // 确保是0.01元
  wordLimit: 200000, // 20万字
  isTest: true,
  features: ['每月20万字AI生成', '0.01元测试支付', '完整功能体验', '无限次数测试', '会员专属优先客服']
}, {
  id: 'basic',
  name: '基础会员',
  price: 50,
  wordLimit: 100000,
  features: ['每月10万字AI生成', '无限小说数量', '专属AI写作模型', '会员专属优先客服']
}, {
  id: 'premium',
  name: '高级会员',
  price: 100,
  wordLimit: 220000,
  isPopular: true,
  discountPercentage: 15,
  features: ['每月22万字AI生成', '无限小说数量', '专属AI写作模型', '优先生成队列', '会员专属优先客服']
}, {
  id: 'ultimate',
  name: '旗舰会员',
  price: 200,
  wordLimit: 500000,
  discountPercentage: 20,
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
      
      // 测试套餐特殊处理：保持0.01元价格，无限次测试
      const actualPrice = selectedTier.id === 'test' ? 0.01 : finalPrice;
      
      console.log('发起支付请求:', { 
        tierId, 
        originalPrice: selectedTier.price,
        finalPrice: actualPrice, 
        userId: user.id, 
        agentCode, 
        referralCode,
        isTestTier: selectedTier.id === 'test'
      });
      
      // 跳转到微信支付页面
      navigate(`/wechat-pay?tier=${tierId}&amount=${actualPrice}&agent=${agentCode}&referral=${referralCode || ''}`);
      onOpenChange(false);
      
    } catch (error) {
      console.error('处理支付失败:', error);
      toast.error('处理支付时出错');
    } finally {
      setIsProcessing(false);
    }
  };
  
  // 修改getCurrentTierId函数，让测试套餐始终显示为可购买状态
  const getCurrentTierId = () => {
    // 测试套餐永远不显示为当前方案，始终可以购买
    const currentTier = user?.membershipTier || null;
    return currentTier;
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
            选择适合您需求的会员方案，立即提升写作效率和AI生成能力。测试套餐支持无限次数0.01元支付测试。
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
              isActive={tier.id !== 'test' && getCurrentTierId() === tier.id} 
              onSelectPlan={handleSelectPlan} 
              isLoading={isProcessing} 
            />
          ))}
        </div>
        
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent">
          <div className="max-w-lg mx-auto flex items-center gap-3 bg-primary/10 p-3 rounded-lg">
            <Shield className="h-5 w-5 text-primary" />
            <p className="text-sm">付款安全由微信支付提供保障。测试套餐支持0.01元无限次数真实支付测试。</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MembershipPlans;
