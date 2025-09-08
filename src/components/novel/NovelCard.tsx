import React, { useState } from 'react';
import { Upload, MoreVertical } from 'lucide-react';
import { Novel } from '@/types/novel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface NovelCardProps {
  novel: Novel;
  onClick: (novel: Novel) => void;
}

const NovelCard = ({ novel, onClick }: NovelCardProps) => {
  const [coverImage, setCoverImage] = useState<string | null>(null);

  const handleClick = () => {
    console.log('NovelCard clicked, novel:', novel.title, novel.id);
    onClick(novel);
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCoverImage(result);
        // 保存封面到本地存储
        localStorage.setItem(`novel-cover-${novel.id}`, result);
      };
      reader.readAsDataURL(file);
    }
  };

  // 组件加载时从本地存储读取封面
  React.useEffect(() => {
    const savedCover = localStorage.getItem(`novel-cover-${novel.id}`);
    if (savedCover) {
      setCoverImage(savedCover);
    }
  }, [novel.id]);

  return (
    <div
      className="bg-background rounded-lg border hover:shadow-md transition-all cursor-pointer overflow-hidden group"
      onClick={handleClick}
    >
      {/* 封面区域 */}
      <div className="relative aspect-[3/4] bg-gradient-to-br from-blue-400 to-purple-600">
        {coverImage ? (
          <img src={coverImage} alt={novel.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-600">
            <div className="text-white text-center">
              <p className="font-bold text-lg mb-2">{novel.title}</p>
              <p className="text-sm opacity-90">点击上传封面</p>
            </div>
          </div>
        )}
        
        {/* 标签 */}
        <div className="absolute top-2 left-2">
          <Badge variant="destructive" className="text-xs">
            联名厂牌
          </Badge>
        </div>

        {/* 上传按钮 */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <label className="cursor-pointer">
            <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
              <Upload className="h-3 w-3" />
            </Button>
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* 更多操作按钮 */}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
            <MoreVertical className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* 底部信息 */}
      <div className="p-3">
        <h3 className="font-medium text-sm truncate mb-1">{novel.title}</h3>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>梦子</span>
          <span>{novel.chapters?.length || 0}</span>
        </div>
      </div>
    </div>
  );
};

export default NovelCard;