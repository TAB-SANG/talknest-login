import React, { useState } from 'react';
import { Upload, MoreVertical, Edit, Image, Info, Trash2, Check } from 'lucide-react';
import { Novel } from '@/types/novel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import NovelEditDialog from './NovelEditDialog';
import DeleteNovelDialog from './DeleteNovelDialog';
import { cn } from '@/lib/utils';

interface NovelCardProps {
  novel: Novel;
  onClick: (novel: Novel) => void;
  onUpdate?: (novel: Novel) => void;
  onDelete?: (novel: Novel) => void;
  selectionMode?: boolean;
  selected?: boolean;
}
const NovelCard = ({
  novel,
  onClick,
  onUpdate,
  onDelete,
  selectionMode = false,
  selected = false
}: NovelCardProps) => {
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const handleClick = () => {
    console.log('NovelCard clicked, novel:', novel.title, novel.id);
    onClick(novel);
  };
  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = event => {
        const result = event.target?.result as string;
        setCoverImage(result);
        // 保存封面到本地存储
        localStorage.setItem(`novel-cover-${novel.id}`, result);
      };
      reader.readAsDataURL(file);
    }
  };
  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  const handleEdit = () => {
    setShowEditDialog(true);
  };
  const handleChangeCover = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = event => {
          const result = event.target?.result as string;
          setCoverImage(result);
          localStorage.setItem(`novel-cover-${novel.id}`, result);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };
  const handleNovelUpdate = (updatedNovel: Novel) => {
    onUpdate?.(updatedNovel);
    setShowEditDialog(false);
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    onDelete?.(novel);
  };

  // 组件加载时从本地存储读取封面
  React.useEffect(() => {
    const savedCover = localStorage.getItem(`novel-cover-${novel.id}`);
    if (savedCover) {
      setCoverImage(savedCover);
    }
  }, [novel.id]);
  return <div className={cn(
      "bg-background rounded border hover:shadow-md transition-all overflow-hidden group",
      selectionMode && selected && "ring-2 ring-primary"
    )}>
      {/* 封面区域 - 可点击进入小说 */}
      <div 
        className="relative aspect-[3/4] bg-gradient-to-br from-blue-400 to-purple-600 cursor-pointer" 
        onClick={handleClick}
      >
        {coverImage ? <img src={coverImage} alt={novel.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-600 relative overflow-hidden">
            {/* 背景装饰 */}
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 via-transparent to-pink-500/20"></div>
            <div className="absolute top-4 right-4 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
            <div className="absolute bottom-6 left-6 w-8 h-8 bg-yellow-300/20 rounded-full blur-sm"></div>
            
            <div className="text-white text-center relative z-10 px-2">
              <p className="font-bold text-xs tracking-wide drop-shadow-lg bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-tight line-clamp-2">
                {novel.title}
              </p>
              <div className="mt-1 w-8 h-0.5 bg-gradient-to-r from-transparent via-white/80 to-transparent mx-auto"></div>
            </div>
          </div>}
        
        {/* 选择模式下的复选框 */}
        {selectionMode && (
          <div className="absolute top-1 left-1">
            <div className={cn(
              "w-4 h-4 rounded border flex items-center justify-center transition-all",
              selected 
                ? "bg-primary border-primary" 
                : "bg-background/80 border-white backdrop-blur-sm"
            )}>
              {selected && <Check className="w-3 h-3 text-primary-foreground" />}
            </div>
          </div>
        )}

        {/* 右上角操作按钮 */}
        {!selectionMode && (
          <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="secondary" className="h-5 w-5 p-0" onClick={e => e.stopPropagation()}>
                <MoreVertical className="h-2.5 w-2.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={e => {
              e.stopPropagation();
              handleEdit();
            }}>
                <Edit className="h-3 w-3 mr-1.5" />
                <span className="text-xs">编辑小说</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={e => {
              e.stopPropagation();
              handleChangeCover();
            }}>
                <Image className="h-3 w-3 mr-1.5" />
                <span className="text-xs">更换封面</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={e => {
                  e.stopPropagation();
                  handleDelete();
                }}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-3 w-3 mr-1.5" />
                <span className="text-xs">删除小说</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        )}
      </div>

      {/* 底部信息 - 不可点击 */}
      <div className="p-1.5 bg-gradient-to-r from-background via-background/95 to-background border-t border-border/50">
        <div className="flex items-start gap-1 mb-1">
          <h3 className="font-semibold text-[10px] text-foreground truncate tracking-wide leading-tight hover:text-primary transition-colors duration-200 flex-1">
            {novel.title}
          </h3>
          {novel.description && (
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-4 w-4 p-0 hover:bg-primary/10 rounded-full transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Info className="h-2.5 w-2.5 text-muted-foreground hover:text-primary" />
                </Button>
              </HoverCardTrigger>
              <HoverCardContent 
                className="w-80 p-4 bg-background border border-border shadow-lg z-50" 
                side="top"
                align="end"
              >
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm text-foreground">{novel.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {novel.description || "暂无简介"}
                  </p>
                </div>
              </HoverCardContent>
            </HoverCard>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground font-medium bg-muted/50 px-1.5 py-0.5 rounded-full">
            共 {novel.chapters?.length || 0} 章
          </span>
          <div className="w-1 h-1 bg-gradient-to-r from-primary to-secondary rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* 编辑对话框 */}
      <NovelEditDialog novel={novel} isOpen={showEditDialog} onOpenChange={setShowEditDialog} onUpdate={handleNovelUpdate} />
      
      {/* 删除确认对话框 */}
      <DeleteNovelDialog 
        novel={novel} 
        isOpen={showDeleteDialog} 
        onOpenChange={setShowDeleteDialog} 
        onConfirm={handleConfirmDelete} 
      />
    </div>;
};
export default NovelCard;