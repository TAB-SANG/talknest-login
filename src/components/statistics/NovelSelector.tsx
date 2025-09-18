import React from 'react';
import { ChevronDown } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNovel } from '@/contexts/NovelContext';

export const NovelSelector: React.FC = () => {
  const { novels, currentNovel, selectNovel } = useNovel();

  const handleSelectNovel = (novelId: string) => {
    selectNovel(novelId);
  };

  // 生成封面显示内容
  const getCoverContent = (novel: typeof currentNovel) => {
    if (novel?.cover) {
      return (
        <img 
          src={novel.cover} 
          alt={`${novel.title}封面`}
          className="w-full h-full object-cover"
        />
      );
    }
    
    // 默认封面显示小说标题的前两个字符
    const displayText = novel?.title ? novel.title.slice(0, 2) : '封面';
    return (
      <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
        {displayText}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg border p-3 w-full">
      <div className="mb-3">
        <label className="text-xs text-muted-foreground block mb-1">选择小说：</label>
        <Select
          value={currentNovel?.id || ''}
          onValueChange={handleSelectNovel}
        >
          <SelectTrigger className="w-full h-8 text-xs">
            <SelectValue placeholder="选择小说" />
          </SelectTrigger>
          <SelectContent>
            {novels.map((novel) => (
              <SelectItem key={novel.id} value={novel.id} className="text-xs">
                {novel.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex flex-col items-center">
        <div className="w-16 h-20 bg-gradient-to-b from-blue-400 to-blue-600 rounded border overflow-hidden mb-2">
          {getCoverContent(currentNovel)}
        </div>
        <div className="text-center">
          <div className="text-sm font-medium text-foreground">
            {currentNovel ? currentNovel.title : '天下第一深客'}
          </div>
          <div className="text-xs text-muted-foreground">
            {currentNovel ? `${currentNovel.volumes?.flatMap(v => v.chapters).length || 0}个章节` : '三部作品'}
          </div>
        </div>
      </div>
    </div>
  );
};