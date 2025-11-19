
import React from 'react';
import { MembershipCard, MembershipTier } from './MembershipCard';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { Stars, Shield } from 'lucide-react';
import { useTokenCount } from '@/hooks/useTokenCount';
import { useNavigate } from 'react-router-dom';

const MEMBERSHIP_TIERS: MembershipTier[] = [
{
  id: 'entry',
  name: '入门会员',
  price: 9.8,
  wordLimit: 1000000, // 100万token
  storageQuota: 0,
  features: ['每月100万token', '基础AI模型', '会员专属客服']
}, {
  id: 'standard',
  name: '标准会员',
  price: 18.8,
  wordLimit: 2000000, // 200万token
  storageQuota: 104857600, // 100MB
  features: ['每月200万token', '100MB云端存储', '基础AI模型', '会员专属客服']
}, {
  id: 'pro',
  name: '专业会员',
  price: 48.8,
  wordLimit: 5000000, // 500万token
  storageQuota: 524288000, // 500MB
  isPopular: true,
  features: ['每月500万token', '500MB云端存储', '可更换AI模型', '会员专属优先客服']
}, {
  id: 'flagship',
  name: '旗舰会员',
  price: 68.8,
  wordLimit: 7000000, // 700万token
  storageQuota: 2147483648, // 2GB
  features: ['每月700万token', '2GB云端存储', '可更换AI模型', '会员专属优先客服', '定制功能一次']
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
  const [isProcessing, setIsProcessing] = React.useState(false);

  const handleSelectPlan = async (tierId: string) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const selectedTier = MEMBERSHIP_TIERS.find(tier => tier.id === tierId);
      if (!selectedTier) {
        toast.error('未找到选择的会员方案');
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
        userId: user.id
      });
      
      // 跳转到微信支付页面
      navigate(`/wechat-pay?tier=${tierId}&amount=${finalPrice}`);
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
