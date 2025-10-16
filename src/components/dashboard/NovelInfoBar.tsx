
import React from 'react';
import { Book } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Novel } from '@/types/novel';

interface Props {
  currentNovel: Novel;
}

const NovelInfoBar: React.FC<Props> = ({ currentNovel }) => (
  <div className="flex items-center gap-2 p-2 bg-primary/10 rounded-lg mb-4">
    <Book className="h-5 w-5 text-primary" />
    <div>
      <span className="text-sm font-medium">当前小说：</span>
      <Badge variant="outline" className="ml-1">
        {currentNovel.title}
      </Badge>
    </div>
  </div>
);

export default NovelInfoBar;
