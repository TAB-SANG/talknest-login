import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Edit, Save, X, Maximize2, Minimize2 } from 'lucide-react';
import { toast } from 'sonner';

interface ContentViewEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: string;
  title: string;
  libraryType: string;
  onSave?: (content: string) => void;
  readOnly?: boolean;
}

export const ContentViewEditDialog: React.FC<ContentViewEditDialogProps> = ({
  open,
  onOpenChange,
  content,
  title,
  libraryType,
  onSave,
  readOnly = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const [isMaximized, setIsMaximized] = useState(false);

  // 当对话框打开或content变化时，同步编辑内容
  useEffect(() => {
    if (open) {
      setEditContent(content);
      setIsEditing(false); // 重置编辑状态
    }
  }, [open, content]);

  // 当对话框关闭时重置状态
  useEffect(() => {
    if (!open) {
      setIsEditing(false);
      setIsMaximized(false);
    }
  }, [open]);

  const handleEdit = () => {
    setEditContent(content);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(editContent);
      toast.success('内容保存成功');
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(content);
    setIsEditing(false);
  };

  const getLibraryTitle = () => {
    const titles = {
      outline: '大纲',
      detailed: '卷岗',
      chapter: '章纲',
      material: '素材',
      summary: '摘要',
      imitation: '仿写'
    };
    return titles[libraryType] || '内容';
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) setIsMaximized(false);
    }}>
      <DialogContent className={isMaximized ? "max-w-[95vw] h-[95vh]" : "sm:max-w-[800px] max-h-[80vh]"}>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{getLibraryTitle()} - {title}</span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMaximized(!isMaximized)}
                className="h-6 w-6"
              >
                {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
              {!readOnly && !isEditing && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEdit}
                >
                  <Edit className="w-3 h-3 mr-1" />
                  编辑
                </Button>
              )}
              {isEditing && (
                <>
                  <Button
                    size="sm"
                    onClick={handleSave}
                  >
                    <Save className="w-3 h-3 mr-1" />
                    保存
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancel}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className={isMaximized ? "flex flex-col gap-4 flex-1 min-h-0" : "flex flex-col gap-4 max-h-[60vh]"}>
          {isEditing ? (
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className={isMaximized ? "flex-1 resize-none" : "min-h-[400px] resize-none"}
              placeholder="请输入内容..."
            />
          ) : (
            <ScrollArea className={isMaximized ? "flex-1" : "max-h-[400px]"}>
              <div className="whitespace-pre-wrap p-4 border rounded-lg bg-muted/10">
                {content || '暂无内容'}
              </div>
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};