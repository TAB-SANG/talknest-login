
import React, { useRef } from 'react';
import NovelCard from './NovelCard';
import CreateNovelCard from './CreateNovelCard';
import { Novel } from '@/contexts/AiContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface NovelListProps {
  novels: Novel[];
  onNovelClick: (id: string) => void;
  onCreateClick: () => void;
  searchQuery: string;
  onEditClick?: (id: string, title: string) => void;
  onDeleteClick?: (id: string) => void;
  editingNovelId?: string | null;
  editTitle?: string;
  onEditTitleChange?: (title: string) => void;
  onSaveEdit?: (id: string) => void;
  onCancelEdit?: () => void;
}

const NovelList = ({ 
  novels, 
  onNovelClick, 
  onCreateClick, 
  searchQuery,
  onEditClick,
  onDeleteClick,
  editingNovelId,
  editTitle = '',
  onEditTitleChange,
  onSaveEdit,
  onCancelEdit
}: NovelListProps) => {
  const filteredNovels = searchQuery
    ? novels.filter(novel => novel.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : novels;

  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {filteredNovels.map((novel) => (
        <div key={novel.id} className="relative group">
          {editingNovelId === novel.id ? (
            <div className="bg-white rounded-lg shadow-sm border p-6 flex flex-col items-center justify-center">
              <Input
                ref={inputRef}
                value={editTitle}
                onChange={(e) => onEditTitleChange?.(e.target.value)}
                className="mb-4"
                placeholder="小说标题"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onSaveEdit) {
                    onSaveEdit(novel.id);
                  } else if (e.key === 'Escape' && onCancelEdit) {
                    onCancelEdit();
                  }
                }}
              />
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  onClick={() => onSaveEdit?.(novel.id)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Check className="h-4 w-4 mr-1" />
                  保存
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={onCancelEdit}
                >
                  <X className="h-4 w-4 mr-1" />
                  取消
                </Button>
              </div>
            </div>
          ) : (
            <>
              <NovelCard novel={novel} onClick={onNovelClick} />
              
              {/* 小说卡片操作按钮 */}
              {onEditClick && onDeleteClick && (
                <div className="absolute top-2 right-2 hidden group-hover:flex space-x-1">
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-7 w-7 bg-white/80 hover:bg-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditClick(novel.id, novel.title);
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9"></path>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-7 w-7 bg-white/80 hover:bg-white text-red-500"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18"></path>
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认删除小说</AlertDialogTitle>
                        <AlertDialogDescription>
                          您确定要删除《{novel.title}》吗？此操作无法撤销，所有章节内容将被永久删除。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteClick(novel.id);
                          }}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          删除
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </>
          )}
        </div>
      ))}

      <CreateNovelCard onClick={onCreateClick} />

      {/* 空状态 */}
      {filteredNovels.length === 0 && searchQuery && (
        <div className="col-span-full text-center py-12">
          <p className="text-muted-foreground">未找到与 "{searchQuery}" 相关的小说</p>
        </div>
      )}
      
      {filteredNovels.length === 0 && !searchQuery && novels.length === 0 && (
        <div className="col-span-full text-center py-12">
          <p className="text-muted-foreground">目前没有小说，点击"新建小说"开始创作</p>
        </div>
      )}
    </div>
  );
};

export default NovelList;
