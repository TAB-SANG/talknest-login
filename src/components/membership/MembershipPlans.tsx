
import React, { useState } from 'react';
import { MembershipCard, MembershipTier } from './MembershipCard';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { CreditCard, Stars, Shield } from 'lucide-react';

const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'basic',
    name: '基础会员',
    price: 50,
    wordLimit: 100000, // 10万字
    features: [
      '每月10万字AI生成',
      '无限小说数量',
      '专属AI写作模型',
      '会员专属优先客服'
    ]
  },
  {
    id: 'premium',
    name: '高级会员',
    price: 100,
    wordLimit: 220000, // 22万字
    isPopular: true,
    discountPercentage: 15, // 15% 折扣
    features: [
      '每月22万字AI生成',
      '无限小说数量',
      '专属AI写作模型',
      '优先生成队列',
      '会员专属优先客服'
    ]
  },
  {
    id: 'ultimate',
    name: '旗舰会员',
    price: 200,
    wordLimit: 500000, // 50万字
    discountPercentage: 20, // 20% 折扣
    features: [
      '每月50万字AI生成',
      '无限小说数量',
      '专属AI写作模型',
      '最高优先生成队列',
      '24小时会员专享客服',
      '个性化AI模型调优'
    ]
  }
];

export interface MembershipPlansProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const MembershipPlans = ({ 
  open, 
  onOpenChange 
}: MembershipPlansProps) => {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  
  const handleSelectPlan = async (tierId: string) => {
    if (!user) {
      toast.error('请先登录');
      return;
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
      
      // 更新用户资料
      const { error } = await supabase.auth.updateUser({
        data: {
          is_vip: true,
          vip_expiry: vipExpiry.toISOString(),
          membership_tier: tierId,
          words_quota: selectedTier.wordLimit
        }
      });
      
      if (error) {
        throw error;
      }
      
      // 更新数据库中的信息
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          is_vip: true,
          vip_expiry: vipExpiry.toISOString(),
          membership_tier: tierId,
          words_quota: selectedTier.wordLimit,
          membership_start_date: new Date().toISOString()
        })
        .eq('id', user.id);
      
      if (profileError) {
        throw profileError;
      }
      
      toast.success('会员方案更新成功！');
      onOpenChange(false);
    } catch (error) {
      console.error('更新会员失败:', error);
      toast.error('更新会员失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const getCurrentTierId = () => {
    return user?.membershipTier || null;
  };
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[92vh] md:h-auto">
        <SheetHeader className="mb-8">
          <div className="flex items-center justify-center gap-2">
            <Stars className="h-6 w-6 text-primary" />
            <SheetTitle className="text-2xl">会员方案</SheetTitle>
          </div>
          <SheetDescription className="text-center max-w-lg mx-auto">
            选择适合您需求的会员方案，立即提升写作效率和AI生成能力
          </SheetDescription>
        </SheetHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 pb-20">
          {MEMBERSHIP_TIERS.map((tier) => (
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
            <p className="text-sm">会员费用支持随时取消，为您提供最大的灵活性。付款安全由银联、支付宝和微信支付提供保障。</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MembershipPlans;
