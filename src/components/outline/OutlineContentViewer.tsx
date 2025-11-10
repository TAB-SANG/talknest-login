
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Maximize2, Minimize2 } from 'lucide-react';
import { toast } from 'sonner';
import { OutlineFile } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { useChapterOutlineGeneration } from '@/hooks/outline/useChapterOutlineGeneration';

interface OutlineContentViewerProps {
  file: OutlineFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
  onChapterGenerated?: () => void;
}

const OutlineContentViewer: React.FC<OutlineContentViewerProps> = ({
  file,
  open,
  onOpenChange,
  onUpdate,
  onChapterGenerated
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [isMaximized, setIsMaximized] = useState(false);
  
  const { openConfigDialog } = useChapterOutlineGeneration();

  React.useEffect(() => {
    if (file) {
      setEditedName(file.name);
      setEditedContent(file.outlineContent || file.content || '');
    }
  }, [file]);

  const handleSave = () => {
    if (!file) return;

    try {
      // 更新文件名
      if (editedName !== file.name) {
        OutlineFileService.renameFile(file.id, editedName);
      }

      // 更新大纲内容
      OutlineFileService.updateOutlineContent(file.id, editedContent);
      
      toast.success('大纲已更新');
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      console.error('更新大纲失败:', error);
      toast.error('更新大纲失败');
    }
  };

  const handleCancel = () => {
    if (file) {
      setEditedName(file.name);
      setEditedContent(file.outlineContent || file.content || '');
    }
    setIsEditing(false);
  };

  const handleGenerateChapters = () => {
    console.log("生成章纲按钮被点击", file);
    
    if (!file || !file.isGeneratedOutline) {
      toast.error("只能从生成的大纲文件生成章纲");
      return;
    }
    
    const outlineContent = file.outlineContent || file.content || "";
    console.log("大纲内容:", outlineContent.substring(0, 100));
    
    if (!outlineContent.trim()) {
      toast.error("大纲内容为空，无法生成章纲");
      return;
    }
    
    console.log("调用openConfigDialog");
    openConfigDialog();
    if (onChapterGenerated) {
      onChapterGenerated();
    }
  };

  if (!file) return null;

  const contentText = file.outlineContent || file.content || '暂无内容';

  return (
    <Dialog open={open} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) setIsMaximized(false);
    }}>
      <DialogContent className={isMaximized ? "max-w-[95vw] h-[95vh] flex flex-col" : "max-w-4xl max-h-[90vh] flex flex-col"}>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {isEditing ? (
              <Input
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="flex-1 mr-4"
              />
            ) : (
              <span>{file.name}</span>
            )}
            <div className="flex gap-2 items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMaximized(!isMaximized)}
                className="h-6 w-6"
              >
                {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
              {!isEditing && file.isGeneratedOutline && (
                <>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    编辑
                  </Button>
                  <Button 
                    variant="default" 
                    size="sm"
                    onClick={handleGenerateChapters}
                  >
                    生成章纲
                  </Button>
                </>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 space-y-4">
          {file.isGeneratedOutline ? (
            <>
              <Label>大纲内容</Label>
              {isEditing ? (
                <Textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="min-h-[500px] resize-none"
                  placeholder="请输入大纲内容..."
                />
              ) : (
                <ScrollArea className="h-[500px] w-full rounded-md border p-4">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {contentText}
                  </div>
                </ScrollArea>
              )}
            </>
          ) : (
            <div className="p-4 text-center text-muted-foreground border rounded-md">
              <p>此文件包含大纲规则，不是生成的大纲文本</p>
              <p className="text-sm mt-2">规则数量: {file.rules.length}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          {isEditing ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancel}>
                取消
              </Button>
              <Button onClick={handleSave}>
                保存
              </Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              关闭
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OutlineContentViewer;
