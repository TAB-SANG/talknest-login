
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Novel } from '@/types/novel';
import { Book, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface NovelSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  novels: Novel[];
  onSelectNovel: (novelId: string) => void;
  onStartWithoutNovel?: () => void; // 可选：不绑定小说直接开始
}

const NovelSelectionDialog: React.FC<NovelSelectionDialogProps> = ({
  isOpen,
  onClose,
  novels,
  onSelectNovel,
  onStartWithoutNovel
}) => {
  const [selectedNovelId, setSelectedNovelId] = useState<string>('');
  const navigate = useNavigate();

  // 当对话框打开时进行完整的数据验证和重置
  useEffect(() => {
    if (isOpen) {
      console.log('=== 小说选择对话框打开 ===');
      console.log('接收到的小说列表详细信息:');
      novels.forEach((novel, index) => {
        console.log(`小说 ${index + 1}:`, {
          id: novel.id,
          title: novel.title,
          description: novel.description,
          chaptersCount: novel.volumes?.flatMap(v => v.chapters).length || 0,
          createdAt: novel.createdAt,
          updatedAt: novel.updatedAt
        });
      });
      console.log('小说总数量:', novels.length);
      
      // 强制重置选择状态
      setSelectedNovelId('');
      
      if (novels.length > 0) {
        // 检查每个小说是否有效
        const validNovels = novels.filter(novel => 
          novel && 
          novel.id && 
          novel.title && 
          typeof novel.id === 'string' && 
          typeof novel.title === 'string'
        );
        
        console.log('有效小说数量:', validNovels.length);
        console.log('有效小说列表:', validNovels.map(n => ({ id: n.id, title: n.title })));
        
        if (validNovels.length > 0) {
          const firstValidNovel = validNovels[0];
          setSelectedNovelId(firstValidNovel.id);
          console.log('自动选择第一个有效小说:', firstValidNovel.title, 'ID:', firstValidNovel.id);
        } else {
          console.error('没有有效的小说！');
        }
      } else {
        console.log('警告：没有可用的小说');
      }
    }
  }, [isOpen, novels]);

  // 验证选择的小说是否仍然有效
  useEffect(() => {
    if (selectedNovelId && novels.length > 0) {
      const currentNovelExists = novels.some(novel => novel && novel.id === selectedNovelId);
      console.log(`验证选择的小说 ${selectedNovelId} 是否存在:`, currentNovelExists);
      
      if (!currentNovelExists) {
        console.log('当前选择的小说已失效，重新选择第一个:', selectedNovelId);
        const validNovels = novels.filter(novel => novel && novel.id && novel.title);
        if (validNovels.length > 0) {
          setSelectedNovelId(validNovels[0].id);
          console.log('重新选择为:', validNovels[0].title, 'ID:', validNovels[0].id);
        }
      }
    }
  }, [novels, selectedNovelId]);

  const handleConfirm = () => {
    console.log('=== 确认选择小说 ===');
    console.log('选择的小说ID:', selectedNovelId);
    console.log('当前可用小说:', novels.map(n => ({ id: n.id, title: n.title })));
    
    if (selectedNovelId) {
      const selectedNovel = novels.find(novel => novel && novel.id === selectedNovelId);
      if (selectedNovel) {
        console.log('确认选择的小说详细信息:', {
          id: selectedNovel.id,
          title: selectedNovel.title,
          description: selectedNovel.description,
          chaptersCount: selectedNovel.volumes?.flatMap(v => v.chapters).length || 0
        });
        onSelectNovel(selectedNovelId);
        onClose();
      } else {
        console.error('错误：找不到选择的小说', selectedNovelId);
        console.error('可用的小说ID列表:', novels.map(n => n?.id));
      }
    } else {
      console.log('没有选择任何小说');
    }
  };

  const handleCreateNovel = () => {
    console.log('前往创建小说页面');
    onClose();
    navigate('/novel-editor');
  };

  const selectedNovel = novels.find(novel => novel && novel.id === selectedNovelId);

  // 过滤有效小说
  const validNovels = novels.filter(novel => 
    novel && 
    novel.id && 
    novel.title && 
    typeof novel.id === 'string' && 
    typeof novel.title === 'string'
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Book className="h-5 w-5 text-primary" />
            选择小说（可选）
          </DialogTitle>
          <DialogDescription>
            可选择绑定小说开始新的对话，也可直接开始不绑定
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {validNovels.length === 0 ? (
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                您还没有创建任何小说
              </p>
              <Button 
                onClick={handleCreateNovel}
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                前往小说库创建小说
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">选择小说：</label>
                <Select 
                  value={selectedNovelId} 
                  onValueChange={(value) => {
                    const selectedNovel = validNovels.find(n => n.id === value);
                    console.log('用户选择小说:', value, selectedNovel?.title);
                    setSelectedNovelId(value);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择一本小说" />
                  </SelectTrigger>
                  <SelectContent>
                    {validNovels.map((novel) => (
                      <SelectItem key={novel.id} value={novel.id}>
                        {novel.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {selectedNovel && (
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-700">
                    将为小说《{selectedNovel.title}》创建新对话
                  </p>
                  {selectedNovel.description && (
                    <p className="text-xs text-purple-600 mt-1">
                      {selectedNovel.description}
                    </p>
                  )}
                  <p className="text-xs text-purple-500 mt-1">
                    章节数量: {selectedNovel.volumes?.flatMap(v => v.chapters).length || 0}
                  </p>
                </div>
              )}
              
              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={onClose} className="flex-1">
                  取消
                </Button>
                <Button 
                  onClick={handleConfirm} 
                  disabled={!selectedNovelId}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                >
                  开始对话
                </Button>
              </div>

              {onStartWithoutNovel && (
                <div className="pt-2">
                  <Button 
                    variant="ghost" 
                    className="w-full text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      onStartWithoutNovel();
                      onClose();
                    }}
                  >
                    不绑定小说，直接开始对话
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NovelSelectionDialog;
