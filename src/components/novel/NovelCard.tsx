import React, { useState } from 'react';
import { Upload, MoreVertical, Edit, Image, Info, Trash2, Check, Cloud } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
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
  const { user } = useAuth();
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
      "bg-card rounded-xl border border-border/40 hover:border-primary/40 transition-all duration-300 ease-out overflow-hidden group",
      "shadow-card hover:shadow-card-hover will-change-transform transform hover:-translate-y-1",
      selectionMode && selected && "ring-2 ring-primary shadow-purple-glow scale-[0.98]"
    )}>
      {/* 封面区域 - 可点击进入小说 */}
      <div 
        className="relative aspect-[2/2.4] bg-gradient-to-br from-primary-400 via-primary-600 to-primary-800 cursor-pointer overflow-hidden" 
        onClick={handleClick}
      >
        {coverImage ? <img src={coverImage} alt={novel.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" /> : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-400 via-primary-600 to-primary-800 relative overflow-hidden">
            {/* 背景装饰 */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/20 via-transparent to-primary-700/20"></div>
            <div className="absolute top-4 right-4 w-20 h-20 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-6 left-6 w-16 h-16 bg-primary-300/10 rounded-full blur-2xl"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
            
            <div className="text-white text-center relative z-10 px-4">
              <p className="font-bold text-[15px] tracking-wide drop-shadow-2xl leading-snug line-clamp-3 mb-2">
                {novel.title}
              </p>
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent mx-auto opacity-90"></div>
            </div>
          </div>}
        
        {/* 选择模式下的复选框 */}
        {selectionMode && (
          <div className="absolute top-2 left-2 z-10">
            <div className={cn(
              "w-5 h-5 rounded border-2 flex items-center justify-center transition-all shadow-lg",
              selected 
                ? "bg-primary border-primary scale-110" 
                : "bg-background/90 border-white/80 backdrop-blur-sm"
            )}>
              {selected && <Check className="w-3.5 h-3.5 text-primary-foreground" />}
            </div>
          </div>
        )}

        {/* 右上角操作按钮 */}
        {!selectionMode && (
          <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-all duration-200">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="secondary" className="h-7 w-7 p-0 shadow-lg hover:scale-110 transition-transform" onClick={e => e.stopPropagation()}>
                <MoreVertical className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={e => {
              e.stopPropagation();
              handleEdit();
            }}>
                <Edit className="h-3.5 w-3.5 mr-2" />
                <span className="text-sm">编辑小说</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={e => {
              e.stopPropagation();
              handleChangeCover();
            }}>
                <Image className="h-3.5 w-3.5 mr-2" />
                <span className="text-sm">更换封面</span>
              </DropdownMenuItem>
              {user && (
                <DropdownMenuItem 
                  onClick={e => e.stopPropagation()}
                  onSelect={(e) => e.preventDefault()}
                >
                  <CloudUploadButton
                    data={novel}
                    fileName={novel.title}
                    fileType="novel"
                    fileSubtype="complete"
                    variant="ghost"
                    size="sm"
                    className="w-full h-auto p-0 justify-start gap-2 hover:bg-transparent"
                  >
                    <span className="text-sm">上传云端</span>
                  </CloudUploadButton>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem 
                onClick={e => {
                  e.stopPropagation();
                  handleDelete();
                }}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" />
                <span className="text-sm">删除小说</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        )}
      </div>

      {/* 底部信息 - 不可点击 */}
      <div className="p-3 bg-card/80 backdrop-blur-md border-t border-border/30">
        <div className="flex items-start gap-2">
          <h3 className="font-semibold text-[15px] text-foreground truncate tracking-tight leading-tight hover:text-primary transition-colors duration-200 flex-1">
            {novel.title}
          </h3>
          {novel.description && (
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-5 w-5 p-0 hover:bg-primary/10 rounded-full transition-all hover:scale-110"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Info className="h-3 w-3 text-muted-foreground hover:text-primary transition-colors" />
                </Button>
              </HoverCardTrigger>
              <HoverCardContent 
                className="w-80 p-4 bg-card border border-border shadow-xl z-50 backdrop-blur-sm" 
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