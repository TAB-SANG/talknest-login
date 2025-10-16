
import React from 'react';
import { MembershipCard, MembershipTier } from './MembershipCard';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Stars, Shield } from 'lucide-react';
import { useTokenCount } from '@/hooks/useTokenCount';
import { useMembership } from '@/hooks/useMembership';
import { AgentSelector } from './AgentSelector';
import { useNavigate } from 'react-router-dom';

const MEMBERSHIP_TIERS: MembershipTier[] = [
{
  id: 'trial',
  name: '测试阶段会员',
  price: 1,
  wordLimit: 500000, // 50万token
  features: ['每月50万token', '基础AI模型', '每月限购一次', '测试专享']
}, {
  id: 'basic',
  name: '基础会员',
  price: 50,
  wordLimit: 500000, // 50万token
  features: ['预计日更1w字', '每月50万token', '基础AI模型', '会员专属优先客服']
}, {
  id: 'premium',
  name: '高级会员',
  price: 106,
  wordLimit: 1000000, // 100万token
  isPopular: true,
  discountPercentage: 15,
  features: ['预计日更2-3w字', '每月100万token', '可更换AI模型', '会员专属优先客服']
}, {
  id: 'ultimate',
  name: 'SVIP会员',
  price: 225,
  wordLimit: 2000000, // 200万token
  discountPercentage: 20,
  features: ['预计日更4-6万字', '每月200万token', '可更换AI模型', '会员专属优先客服', '私人订制功能一次']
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
  const { updateTokenCount, loadTokenUsage } = useTokenCount();
  
  const {
    isProcessing, 
    setIsProcessing,
    agentCode,
    setAgentCode,
    agents
  } = useMembership(open);

  // 检查用户是否已购买过试用会员
  const checkTrialPurchaseLimit = async (tierId: string) => {
    if (tierId !== 'trial') return true;
    
    const currentDate = new Date();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    
    const { data: purchases, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user?.id)
      .eq('membership_tier', 'trial')
      .gte('created_at', firstDayOfMonth.toISOString())
      .limit(1);
      
    if (error) {
      console.error('查询试用会员购买记录失败:', error);
      return false;
    }
    
    return purchases.length === 0;
  };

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
      
      const selectedTier = MEMBERSHIP_TIERS.find(tier => tier.id === tierId);
      if (!selectedTier) {
        toast.error('未找到选择的会员方案');
        return;
      }

      // 检查试用会员购买限制
      const canPurchase = await checkTrialPurchaseLimit(tierId);
      if (!canPurchase) {
        toast.error('测试阶段会员每月只能购买一次，请下月再试');
        return;
      }

      // 计算最终价格
      const finalPrice = selectedTier.discountPercentage 
        ? selectedTier.price * (1 - selectedTier.discountPercentage / 100)
        : selectedTier.price;
      
      console.log('发起支付请求:', { 
        tierId, 
        originalPrice: selectedTier.price,
        finalPrice, 
        userId: user.id, 
        agentCode
      });
      
      // 跳转到微信支付页面，不再传递推荐码
      navigate(`/wechat-pay?tier=${tierId}&amount=${finalPrice}&agent=${agentCode}`);
      onOpenChange(false);
      
    } catch (error) {
      console.error('处理支付失败:', error);
      toast.error('处理支付时出错');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const getCurrentTierId = () => {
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
            选择适合您需求的会员方案，立即提升写作效率和AI生成能力。
          </SheetDescription>
        </SheetHeader>
        
        <div className="max-w-3xl mx-auto mb-6 space-y-4 bg-muted/20 p-4 rounded-lg">
          <AgentSelector 
            agentCode={agentCode}
            setAgentCode={setAgentCode}
            agents={agents}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-4 pb-20">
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
            <p className="text-sm">付款安全由微信支付提供保障。</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MembershipPlans;
