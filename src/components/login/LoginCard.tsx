
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface LoginCardProps {
  children: React.ReactNode;
}

const LoginCard: React.FC<LoginCardProps> = ({ children }) => (
  <Card className="rounded-[24px] shadow-3d-card border-0 bg-white/97 transition-all">
    <CardContent className="pt-10 pb-10 px-7">
      {children}
    </CardContent>
  </Card>
);

export default LoginCard;
