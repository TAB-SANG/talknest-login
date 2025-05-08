
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tag, CheckCircle2, Stars, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';

export type MembershipTier = {
  id: string;
  name: string;
  price: number;
  wordLimit: number;
  isPopular?: boolean;
  features: string[];
  discountPercentage?: number;
};

interface MembershipCardProps {
  tier: MembershipTier;
  isActive?: boolean;
  onSelectPlan: (tierId: string) => void;
  isLoading?: boolean;
}

export const MembershipCard = ({
  tier,
  isActive = false,
  onSelectPlan,
  isLoading = false,
}: MembershipCardProps) => {
  const { id, name, price, wordLimit, isPopular, features, discountPercentage } = tier;
  const originalPrice = discountPercentage ? Math.round(price / (1 - discountPercentage / 100)) : price;
  
  return (
    <Card className={cn(
      "relative flex flex-col h-full transition-all duration-300 overflow-hidden group",
      isPopular 
        ? "shadow-2xl shadow-primary/20 scale-105 border-primary/40 z-10" 
        : "shadow-xl hover:shadow-2xl border-slate-200/80",
      isActive 
        ? "ring-2 ring-primary ring-offset-2" 
        : "hover:translate-y-[-5px]"
    )}>
      {/* 顶部装饰元素 */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      {/* 底部装饰元素 */}
      <div className="absolute -bottom-20 -left-10 w-40 h-40 bg-primary-300/10 rounded-full blur-3xl"></div>
      
      <CardHeader className={cn(
        "relative space-y-1 pb-6 z-10",
        isPopular 
          ? "bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-b border-primary/20" 
          : "bg-gradient-to-br from-slate-100/80 to-white border-b border-slate-200/60"
      )}>
        {isPopular && (
          <div className="px-3 py-1.5 text-xs font-medium bg-gradient-to-r from-primary-400 to-primary-700 text-white rounded-full w-fit mb-1.5 flex items-center gap-1.5 shadow-lg">
            <Stars className="h-3.5 w-3.5" />
            最受欢迎
          </div>
        )}
        <CardTitle className="text-xl flex items-center gap-2 text-gray-800 font-bold">
          {name}
          {isActive && (
            <div className="relative ml-1">
              <div className="absolute -inset-1 rounded-full bg-green-400 blur-sm opacity-70"></div>
              <CheckCircle2 className="h-5 w-5 text-green-500 relative" />
            </div>
          )}
        </CardTitle>
        <CardDescription className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl font-bold bg-gradient-to-br from-primary-600 to-primary-800 bg-clip-text text-transparent">{price}¥</span>
          <span className="text-muted-foreground">/月</span>
          {discountPercentage && (
            <span className="text-sm line-through text-muted-foreground">{originalPrice}¥</span>
          )}
          {discountPercentage && (
            <div className="relative ml-1">
              <div className="absolute inset-0 bg-green-400/20 blur-sm rounded-full"></div>
              <span className="relative text-xs font-semibold px-2 py-0.5 rounded-full bg-gradient-to-r from-green-400 to-green-500 text-white shadow-sm">
                省{discountPercentage}%
              </span>
            </div>
          )}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 pt-5 pb-4 relative z-10">
        <div className="text-base font-medium mb-6 flex items-center gap-2 p-2.5 rounded-lg bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-inner border border-primary/10">
          <div className="p-1 rounded-md bg-primary/10">
            <Tag className="h-4 w-4 text-primary-600" />
          </div>
          <span className="text-primary-700 font-semibold">{wordLimit.toLocaleString()}字/月</span>
        </div>
        
        <ul className="space-y-3 text-sm mt-4">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <div className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary-600" />
              </div>
              <span className="text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      
      <CardFooter className="pt-2 relative z-10 px-6 pb-6">
        <Button 
          onClick={() => onSelectPlan(id)} 
          disabled={isLoading || isActive}
          variant={isActive ? "outline" : "default"}
          className={cn(
            "w-full transition-all duration-300 font-medium p-6",
            isPopular 
              ? "bg-gradient-to-r from-primary-500 to-primary-700 shadow-lg hover:shadow-xl hover:shadow-primary/30 hover:from-primary-400 hover:to-primary-600 text-white" 
              : isActive 
                ? "border-primary text-primary hover:bg-primary/5"
                : "bg-gradient-to-r from-slate-700 to-slate-800 text-white hover:from-slate-600 hover:to-slate-700 shadow-md hover:shadow-lg"
          )}
        >
          <CreditCard className="mr-2 h-4 w-4" />
          {isActive ? "当前方案" : "选择此方案"}
        </Button>
      </CardFooter>
      
      {/* 特殊效果边框 */}
      {isPopular && (
        <div className="absolute inset-0 rounded-lg p-0.5 bg-gradient-to-br from-primary-300 via-transparent to-primary-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
      )}
    </Card>
  );
};
