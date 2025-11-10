
import React from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { OutlineFile } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { useChapterOutlineGeneration } from '@/hooks/outline/useChapterOutlineGeneration';
import MaximizedEditorDialog from '@/components/common/MaximizedEditorDialog';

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
  const { openConfigDialog } = useChapterOutlineGeneration();

  const handleSave = async (content: string, title: string): Promise<boolean> => {
    if (!file) return false;

    try {
      // 更新文件名
      if (title !== file.name) {
        OutlineFileService.renameFile(file.id, title);
      }

      // 更新大纲内容
      OutlineFileService.updateOutlineContent(file.id, content);
      
      toast.success('大纲已更新');
      onUpdate();
      return true;
    } catch (error) {
      console.error('更新大纲失败:', error);
      toast.error('更新大纲失败');
      return false;
    }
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

  if (!file.isGeneratedOutline) {
    return null;
  }

  const contentText = file.outlineContent || file.content || '';

  return (
    <MaximizedEditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title={file.name}
      content={contentText}
      onSave={handleSave}
      autoSave={true}
      fileType="outline"
      additionalActions={
        <Button onClick={handleGenerateChapters} variant="default" size="sm">
          生成章纲
        </Button>
      }
    />
  );
};

export default OutlineContentViewer;
