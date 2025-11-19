import React from 'react';
import { NotificationBell } from './NotificationBell';
import { useIsMobile } from '@/hooks/use-mobile';

export const V2Header: React.FC = () => {
  const isMobile = useIsMobile();
  
  return (
    <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-3 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5">
        <div className="flex items-center justify-between">
          <h1 className={`font-xingkai bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent ${
            isMobile ? 'text-base ml-12' : 'text-title-2'
          }`}>
            {isMobile ? '码字系统' : '恭喜宿主觉醒码字系统,码字即可变强'}
          </h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <NotificationBell />
          </div>
        </div>
      </div>
    </header>
  );
};