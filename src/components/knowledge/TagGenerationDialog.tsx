
import React, { useState } from 'react';
import { Tags, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import DeletableTag from './DeletableTag';
import { supabase } from '@/integrations/supabase/client';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';

interface TagGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tagsContext?: string;
  tagsPrompt?: string;
}

const TagGenerationDialog: React.FC<TagGenerationDialogProps> = ({
  open,
  onOpenChange,
  tagsContext,
  tagsPrompt
}) => {
  const [promptText, setPromptText] = useState('');
  const [generatedTags, setGeneratedTags] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  // Generate tags using Tag Dimensions AI
  const generateTags = async () => {
    if (!promptText.trim()) {
      toast.error('请输入提示词');
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: { 
          prompt: promptText,
          tagsContext: tagsContext || '',
          tagsPrompt: tagsPrompt || '',
          userId: null
        }
      });

      if (error) throw error;
      
      setGeneratedTags(data.tags || []);
      toast.success('标签生成成功');
    } catch (error) {
      console.error('Error generating tags:', error);
      toast.error('生成标签失败');
    } finally {
      setIsGenerating(false);
    }
  };

  // Format tags for other AI systems
  const getFormattedTags = () => {
    if (generatedTags.length === 0) return '';
    
    return `以下是生成的标签维度，请在写作时参考这些维度：\n${generatedTags.join('，')}`;
  };

  // Delete a single tag from the generated tags
  const handleTagDelete = (tagToDelete: string) => {
    setGeneratedTags(prev => prev.filter(tag => tag !== tagToDelete));
  };

  // Save generated tags to file
  const handleSaveToFile = () => {
    if (generatedTags.length === 0) {
      toast.error('没有可保存的标签维度');
      return;
    }

    if (TagDimensionsFileService.isMaxFilesReached()) {
      toast.error(`已达到最大文件数量限制(${20})，请先删除一些文件`);
      return;
    }

    setNewFileName(`标签维度-${TagDimensionsFileService.getFileCount() + 1}`);
    setIsSaveDialogOpen(true);
  };

  // Confirm save to file
  const confirmSaveToFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }

    const content = getFormattedTags();
    const savedFile = TagDimensionsFileService.saveFile(newFileName, content, [...generatedTags]);
    
    if (savedFile) {
      setIsSaveDialogOpen(false);
      toast.success('标签维度已保存到文件');
      // Clear the dialog state after saving
      if (!open) {
        setGeneratedTags([]);
        setPromptText('');
      }
    } else {
      toast.error('保存文件失败');
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>生成标签维度</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">输入提示词</label>
              <Textarea
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="描述你想要的小说类型、风格、主题或其他方面..."
                rows={4}
              />
              <p className="text-xs text-muted-foreground">提示：提供更详细的描述可以获得更准确的标签</p>
            </div>

            <Button 
              onClick={generateTags} 
              disabled={isGenerating || !promptText.trim()}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                  生成中...
                </>
              ) : (
                <>
                  <Tags className="mr-2 h-4 w-4" />
                  生成标签维度
                </>
              )}
            </Button>

            {generatedTags.length > 0 && (
              <div className="space-y-2 mt-4">
                <label className="text-sm font-medium">生成的标签维度</label>
                <div className="p-3 bg-muted rounded-md">
                  <div className="flex flex-wrap gap-2">
                    {generatedTags.map((tag, index) => (
                      <DeletableTag 
                        key={index} 
                        tag={tag} 
                        onDelete={handleTagDelete}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {generatedTags.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium">可供其他AI系统使用的格式</label>
                <Textarea
                  value={getFormattedTags()}
                  readOnly
                  rows={4}
                  className="font-mono text-sm"
                />
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleSaveToFile}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    保存到文件
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(getFormattedTags());
                      toast.success('已复制到剪贴板');
                    }}
                  >
                    复制
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Save to File Dialog */}
      <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>保存标签维度</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">文件名</label>
              <Input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="输入文件名..."
              />
            </div>
            <p className="text-xs text-muted-foreground">
              文件将保存在本地，最多可保存20个文件
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsSaveDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={confirmSaveToFile}>
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TagGenerationDialog;
