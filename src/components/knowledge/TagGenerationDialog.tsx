
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Tag } from 'lucide-react';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import AiFunctionTipDialog from '@/components/ai/AiFunctionTipDialog';
import ContextSelector from '@/components/common/ContextSelector';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

interface TagGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate?: (prompt: string, contexts?: ContextItem[]) => Promise<string[]>;
  isGenerating?: boolean;
  // Knowledge base specific props
  tagsContext?: string;
  tagsPrompt?: string;
  existingFiles?: TagDimensionsFile[];
  onFileCreated?: () => void;
  onFileUpdated?: (fileId: string, content: string, tags: string[]) => void;
}

const TagGenerationDialog: React.FC<TagGenerationDialogProps> = ({
  open,
  onOpenChange,
  onGenerate,
  isGenerating = false,
  tagsContext,
  tagsPrompt,
  existingFiles,
  onFileCreated,
  onFileUpdated
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedContexts, setSelectedContexts] = useState<ContextItem[]>([]);
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      return;
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('tags')) {
      return;
    }

    if (onGenerate) {
      await onGenerate(prompt, selectedContexts);
    }
    
    setPrompt('');
    setSelectedContexts([]);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              生成标签维度
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* 上下文选择区域 */}
            <ContextSelector
              onContextChange={setSelectedContexts}
              selectedContexts={selectedContexts}
            />
            
            <div className="space-y-2">
              <Label htmlFor="prompt">生成提示</Label>
              <Textarea
                id="prompt"
                placeholder="请输入生成标签维度的提示，例如：为奇幻小说生成16-22个标签维度"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="min-h-[80px] resize-none"
              />
            </div>
            
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  '生成标签'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI功能提示弹框 */}
      <AiFunctionTipDialog
        open={currentTip.isOpen}
        onOpenChange={closeTip}
        functionName={getFunctionName(currentTip.functionType)}
      />
    </>
  );
};

export default TagGenerationDialog;
