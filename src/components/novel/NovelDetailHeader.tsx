
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Novel } from '@/types/novel';

interface NovelDetailHeaderProps {
  novel: Novel;
  onBackToNovels: () => void;
}

export function NovelDetailHeader({ novel, onBackToNovels }: NovelDetailHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <Button variant="ghost" onClick={onBackToNovels} className="flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" />
        返回
      </Button>
      <h1 className="text-2xl font-bold">《{novel.title}》</h1>
      <div className="w-20"></div>
    </div>
  );
}
