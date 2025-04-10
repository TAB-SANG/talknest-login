
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tag, CheckCircle2 } from 'lucide-react';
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
      "flex flex-col h-full transition-all",
      isPopular ? "border-primary shadow-lg scale-105" : "",
      isActive ? "bg-primary/10 border-primary/40" : ""
    )}>
      <CardHeader className="space-y-1">
        {isPopular && (
          <div className="px-3 py-1 text-xs bg-primary text-primary-foreground rounded-full w-fit mb-2">
            最受欢迎
          </div>
        )}
        <CardTitle className="text-xl flex items-center gap-2">
          {name}
          {isActive && <CheckCircle2 className="h-5 w-5 text-green-500" />}
        </CardTitle>
        <CardDescription className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-foreground">{price}¥</span>
          <span className="text-muted-foreground">/月</span>
          {discountPercentage && (
            <span className="text-sm line-through text-muted-foreground">{originalPrice}¥</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-base font-medium mb-4 flex items-center gap-2">
          <Tag className="h-4 w-4" />
          <span>{wordLimit.toLocaleString()}字/月</span>
        </div>
        <ul className="space-y-2 text-sm">
          {features.map((feature, i) => (
            <li key={i} className="flex items-baseline gap-2">
              <span className="text-green-500 text-lg">•</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={() => onSelectPlan(id)} 
          disabled={isLoading || isActive}
          className="w-full" 
          variant={isPopular ? "default" : "outline"}
        >
          {isActive ? "当前方案" : "选择此方案"}
        </Button>
      </CardFooter>
    </Card>
  );
};
