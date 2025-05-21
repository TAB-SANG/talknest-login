
import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Check, Tags } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { DeletableTag } from '@/components/knowledge/DeletableTag';

interface TagGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (prompt: string) => Promise<void>;
  isGenerating: boolean;
  generatedTags: string[];
  onSave: (fileName: string, tags: string[]) => void;
}

const TagGenerationDialog: React.FC<TagGenerationDialogProps> = ({
  open,
  onOpenChange,
  onGenerate,
  isGenerating,
  generatedTags,
  onSave
}) => {
  const [prompt, setPrompt] = useState('');
  const [fileName, setFileName] = useState('');
  const [editableTags, setEditableTags] = useState<string[]>([]);
  const [view, setView] = useState<'prompt' | 'result'>('prompt');

  // Reset state when dialog opens
  React.useEffect(() => {
    if (open) {
      setPrompt('');
      setFileName('');
      setView('prompt');
    }

    if (generatedTags.length > 0) {
      setEditableTags(generatedTags);
    }
  }, [open, generatedTags]);

  const handleGenerate = async () => {
    if (prompt.trim()) {
      await onGenerate(prompt);
      setView('result');
    }
  };

  const handleSave = () => {
    const trimmedFileName = fileName.trim() || `标签维度-${new Date().toLocaleString('zh-CN')}`;
    onSave(trimmedFileName, editableTags);
    onOpenChange(false);
  };

  const removeTag = (tagToRemove: string) => {
    setEditableTags(editableTags.filter(tag => tag !== tagToRemove));
  };

  const addTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
      const newTag = e.currentTarget.value.trim();
      if (!editableTags.includes(newTag)) {
        setEditableTags([...editableTags, newTag]);
        e.currentTarget.value = '';
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>生成标签维度</DialogTitle>
        </DialogHeader>
        
        {view === 'prompt' ? (
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="prompt">提示词</Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="输入提示词，帮助AI生成相关的标签维度..."
                rows={5}
                className="resize-none"
              />
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                取消
              </Button>
              <Button 
                onClick={handleGenerate} 
                disabled={!prompt.trim() || isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Tags className="mr-2 h-4 w-4" />
                )}
                生成标签维度
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="grid gap-4 py-4">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-center text-muted-foreground">
                  正在生成标签维度，请稍候...
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fileName">文件名称</Label>
                  <Input
                    id="fileName"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="输入文件名称"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>标签维度</Label>
                  <ScrollArea className="h-[200px] border rounded-md p-4">
                    <div className="flex flex-wrap gap-2">
                      {editableTags.map((tag, index) => (
                        <DeletableTag 
                          key={index} 
                          tag={tag} 
                          onDelete={removeTag} 
                        />
                      ))}
                    </div>
                  </ScrollArea>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="addTag">添加标签</Label>
                  <Input
                    id="addTag"
                    placeholder="输入新标签后按Enter添加"
                    onKeyDown={addTag}
                  />
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setView('prompt')}>
                    返回编辑
                  </Button>
                  <Button 
                    onClick={handleSave}
                    disabled={editableTags.length === 0}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    保存标签维度
                  </Button>
                </DialogFooter>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TagGenerationDialog;
