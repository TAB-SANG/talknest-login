
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Loader2 } from 'lucide-react';

export interface MembershipTier {
  id: string;
  name: string;
  price: number;
  wordLimit: number;
  features: string[];
  isPopular?: boolean;
  discountPercentage?: number;
}

interface MembershipCardProps {
  tier: MembershipTier;
  isActive: boolean;
  onSelectPlan: (tierId: string) => void;
  isLoading: boolean;
}

export const MembershipCard: React.FC<MembershipCardProps> = ({
  tier,
  isActive,
  onSelectPlan,
  isLoading
}) => {
  const originalPrice = tier.price;
  const discountedPrice = tier.discountPercentage 
    ? tier.price * (1 - tier.discountPercentage / 100)
    : tier.price;

  // 格式化字数限制显示 - 使用保守估计值
  const formatWordLimit = (limit: number): string => {
    // 根据不同的wordLimit值返回保守的估计
    if (limit === 150000) {
      return '10万字';
    } else if (limit === 300000) {
      return '20万字';
    } else if (limit === 600000) {
      return '40万字';
    }
    
    // 默认格式化逻辑（备用）
    if (limit >= 10000) {
      return `${(limit / 10000).toFixed(0)}万字`;
    }
    return `${limit.toLocaleString()}字`;
  };

  const handleSelectPlan = () => {
    if (isActive) return;
    
    onSelectPlan(tier.id);
  };

  // 获取按钮文字
  const getButtonText = () => {
    if (isLoading) {
      return (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          处理中...
        </>
      );
    }
    
    if (isActive) {
      return "当前方案";
    }
    
    return "立即开通";
  };

  return (
    <Card className={`relative transition-all duration-300 hover:shadow-lg ${
      tier.isPopular ? 'border-primary shadow-md scale-105' : ''
    } ${isActive ? 'border-green-500 bg-green-50' : ''}`}>
      {tier.isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground px-3 py-1 rounded-full">
            <Star className="w-3 h-3 mr-1" />
            最受欢迎
          </Badge>
        </div>
      )}
      
      {tier.discountPercentage && (
        <div className="absolute -top-2 -right-2">
          <Badge variant="destructive" className="rounded-full px-2 py-1 text-xs">
            省{tier.discountPercentage}%
          </Badge>
        </div>
      )}

      <CardHeader className="text-center pb-4">
        <h3 className="text-xl font-bold">{tier.name}</h3>
        <div className="space-y-1">
          {tier.discountPercentage ? (
            <div className="space-y-1">
              <p className="text-2xl font-bold text-primary">¥{discountedPrice}</p>
              <p className="text-sm text-muted-foreground line-through">¥{originalPrice}</p>
            </div>
          ) : (
            <p className="text-3xl font-bold text-primary">¥{tier.price}</p>
          )}
          <p className="text-sm text-muted-foreground">每月 / {formatWordLimit(tier.wordLimit)}</p>
        </div>
      </CardHeader>

      <CardContent>
        <ul className="space-y-3">
          {tier.features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          onClick={handleSelectPlan}
          disabled={isLoading || isActive}
          variant={isActive ? "secondary" : (tier.isPopular ? "default" : "outline")}
        >
          {getButtonText()}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MembershipCard;
