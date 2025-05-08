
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
      "flex flex-col h-full transition-all border shadow-lg hover:shadow-xl",
      isPopular ? "border-primary relative after:absolute after:inset-0 after:rounded-lg after:shadow-[0_0_0_2px] after:shadow-primary/30" : "",
      isActive ? "bg-primary/5 border-primary" : ""
    )}>
      <CardHeader className={cn(
        "space-y-1",
        isPopular ? "bg-gradient-to-r from-primary/20 to-primary/5" : "",
      )}>
        {isPopular && (
          <div className="px-3 py-1 text-xs bg-primary text-primary-foreground rounded-full w-fit mb-2 flex items-center gap-1">
            <Stars className="h-3 w-3" />
            最受欢迎
          </div>
        )}
        <CardTitle className="text-xl flex items-center gap-2">
          {name}
          {isActive && <CheckCircle2 className="h-5 w-5 text-green-500" />}
        </CardTitle>
        <CardDescription className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-foreground bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">{price}¥</span>
          <span className="text-muted-foreground">/月</span>
          {discountPercentage && (
            <span className="text-sm line-through text-muted-foreground">{originalPrice}¥</span>
          )}
          {discountPercentage && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">省{discountPercentage}%</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-base font-medium mb-4 flex items-center gap-2 p-2 rounded-md bg-primary/5">
          <Tag className="h-4 w-4 text-primary" />
          <span>{wordLimit.toLocaleString()}字/月</span>
        </div>
        <ul className="space-y-3 text-sm mt-4">
          {features.map((feature, i) => (
            <li key={i} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={() => onSelectPlan(id)} 
          disabled={isLoading || isActive}
          className={cn(
            "w-full",
            isPopular ? "bg-gradient-to-r from-primary to-primary/80 shadow-md" : "variant-outline"
          )}
        >
          <CreditCard className="mr-2 h-4 w-4" />
          {isActive ? "当前方案" : "选择此方案"}
        </Button>
      </CardFooter>
    </Card>
  );
};
