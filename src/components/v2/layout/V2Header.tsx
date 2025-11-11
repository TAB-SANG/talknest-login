import React from 'react';
export const V2Header: React.FC = () => {
  return <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-8 py-5">
        <div className="flex items-center gap-5">
          <div className="h-8 w-px bg-border/60" />
          <h1 className="text-title-2 text-foreground">恭喜宿主觉醒码字系统，码字即可变强</h1>
        </div>
      </div>
    </header>;
};