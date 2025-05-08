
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
      "flex flex-col h-full transition-all duration-300 shadow-lg",
      isPopular 
        ? "bg-gradient-to-br from-white to-purple-50 border-purple-300 relative before:absolute before:inset-0 before:rounded-lg before:shadow-[0_0_0_2px] before:shadow-primary/30 before:-z-10" 
        : "bg-gradient-to-br from-white to-slate-50 border-slate-200 hover:border-primary/30",
      isActive 
        ? "ring-2 ring-primary ring-offset-2 shadow-xl" 
        : "hover:shadow-xl hover:translate-y-[-2px]"
    )}>
      <CardHeader className={cn(
        "space-y-1 pb-6 relative overflow-hidden",
        isPopular 
          ? "bg-gradient-to-r from-primary/10 to-purple-50 after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gradient-to-r after:from-transparent after:via-primary/30 after:to-transparent" 
          : "after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gradient-to-r after:from-transparent after:via-slate-200 after:to-transparent"
      )}>
        {isPopular && (
          <div className="px-3 py-1 text-xs font-medium bg-primary text-white rounded-full w-fit mb-2 flex items-center gap-1 shadow-md">
            <Stars className="h-3 w-3" />
            最受欢迎
          </div>
        )}
        <CardTitle className="text-xl flex items-center gap-2 text-gray-800">
          {name}
          {isActive && <CheckCircle2 className="h-5 w-5 text-green-500" />}
        </CardTitle>
        <CardDescription className="flex items-baseline gap-2">
          <span className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-700 bg-clip-text text-transparent">{price}¥</span>
          <span className="text-muted-foreground">/月</span>
          {discountPercentage && (
            <span className="text-sm line-through text-muted-foreground">{originalPrice}¥</span>
          )}
          {discountPercentage && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700 shadow-sm">省{discountPercentage}%</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pt-4">
        <div className="text-base font-medium mb-5 flex items-center gap-2 p-2 rounded-md bg-gradient-to-r from-primary/10 to-purple-100/50 shadow-inner border border-purple-100">
          <Tag className="h-4 w-4 text-primary" />
          <span className="text-primary/80">{wordLimit.toLocaleString()}字/月</span>
        </div>
        <ul className="space-y-3 text-sm mt-4">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <span className="text-gray-600">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="pt-2">
        <Button 
          onClick={() => onSelectPlan(id)} 
          disabled={isLoading || isActive}
          variant={isActive ? "outline" : "default"}
          className={cn(
            "w-full transition-all duration-300",
            isPopular 
              ? "bg-gradient-to-r from-primary to-purple-600 shadow-md hover:shadow-lg hover:from-primary/90 hover:to-purple-600/90" 
              : isActive 
                ? "border-primary text-primary hover:bg-primary/5"
                : ""
          )}
        >
          <CreditCard className="mr-2 h-4 w-4" />
          {isActive ? "当前方案" : "选择此方案"}
        </Button>
      </CardFooter>
    </Card>
  );
};
