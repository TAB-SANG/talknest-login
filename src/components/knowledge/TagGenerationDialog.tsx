import React, { useState, useEffect } from 'react';
import { Tags, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import DeletableTag from './DeletableTag';
import { supabase } from '@/integrations/supabase/client';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';

interface TagGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tagsContext?: string;
  tagsPrompt?: string;
  existingFiles?: TagDimensionsFile[];
  onFileCreated?: () => void;
  onFileUpdated?: (fileId: string, content: string, tags: string[]) => void;
}

const TagGenerationDialog: React.FC<TagGenerationDialogProps> = ({
  open,
  onOpenChange,
  tagsContext,
  tagsPrompt,
  existingFiles = [],
  onFileCreated,
  onFileUpdated
}) => {
  const { user } = useAuth();
  const [promptText, setPromptText] = useState('');
  const [generatedTags, setGeneratedTags] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [saveMode, setSaveMode] = useState<'new' | 'existing'>('new');
  const [selectedFileId, setSelectedFileId] = useState<string>('');

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('标签AI操作完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 生成标签维度
  const generateTags = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    if (!promptText.trim()) {
      toast.error('请输入提示词');
      return;
    }

    setIsGenerating(true);
    try {
      console.log('开始调用标签AI，用户ID:', user.id);
      console.log('提示词:', promptText.substring(0, 50) + '...');
      
      const { data, error } = await supabase.functions.invoke('tags-ai', {
        body: { 
          prompt: promptText,
          tagsContext: tagsContext || '',
          tagsPrompt: tagsPrompt || '',
          userId: user.id
        }
      });

      if (error) {
        console.error('标签AI调用错误:', error);
        throw error;
      }
      
      console.log('标签AI响应:', data);
      
      if (data.tags && Array.isArray(data.tags)) {
        setGeneratedTags(data.tags);
        toast.success(`成功生成 ${data.tags.length} 个标签维度`);
        // 触发token使用量更新
        triggerAIComplete();
      } else {
        throw new Error('未返回有效的标签数据');
      }
    } catch (error) {
      console.error('生成标签失败:', error);
      let errorMessage = '生成标签失败';
      
      if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  // 格式化标签
  const getFormattedTags = () => {
    if (generatedTags.length === 0) return '';
    
    return `以下是生成的标签维度，请在写作时参考这些维度：\n${generatedTags.join('，')}`;
  };

  // 删除标签
  const handleTagDelete = (tagToDelete: string) => {
    setGeneratedTags(prev => prev.filter(tag => tag !== tagToDelete));
  };

  // 保存到文件
  const handleSaveToFile = () => {
    if (generatedTags.length === 0) {
      toast.error('没有可保存的标签维度');
      return;
    }

    if (saveMode === 'new' && TagDimensionsFileService.isMaxFilesReached()) {
      toast.error(`已达到最大文件数量限制(${20})，请先删除一些文件`);
      return;
    }

    setNewFileName(`标签维度-${TagDimensionsFileService.getFileCount() + 1}`);
    setIsSaveDialogOpen(true);
  };

  // 确认保存文件
  const confirmSaveToFile = () => {
    const content = getFormattedTags();
    
    if (saveMode === 'new') {
      // 保存到新文件
      if (!newFileName.trim()) {
        toast.error('请输入文件名');
        return;
      }
      
      const savedFile = TagDimensionsFileService.saveFile(newFileName, content, [...generatedTags]);
      
      if (savedFile) {
        setIsSaveDialogOpen(false);
        toast.success('标签维度已保存到新文件');
        if (onFileCreated) onFileCreated();
      } else {
        toast.error('保存文件失败');
      }
    } else {
      // 保存到现有文件
      if (!selectedFileId) {
        toast.error('请选择一个文件');
        return;
      }
      
      const success = TagDimensionsFileService.updateFileContent(selectedFileId, content, [...generatedTags]);
      
      if (success) {
        setIsSaveDialogOpen(false);
        toast.success('标签维度已更新到文件');
        if (onFileUpdated) onFileUpdated(selectedFileId, content, [...generatedTags]);
      } else {
        toast.error('更新文件内容失败');
      }
    }

    // 清除对话框状态
    if (!open) {
      setGeneratedTags([]);
      setPromptText('');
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
              disabled={isGenerating || !promptText.trim() || !user}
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

            {!user && (
              <p className="text-sm text-muted-foreground text-center">
                请先登录后再使用标签生成功能
              </p>
            )}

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

      {/* 保存文件对话框 */}
      <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>保存标签维度</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">保存模式</label>
              <div className="flex gap-4">
                <Button 
                  variant={saveMode === 'new' ? "default" : "outline"}
                  onClick={() => setSaveMode('new')}
                  className="flex-1"
                >
                  创建新文件
                </Button>
                <Button 
                  variant={saveMode === 'existing' ? "default" : "outline"}
                  onClick={() => setSaveMode('existing')}
                  className="flex-1"
                  disabled={existingFiles.length === 0}
                >
                  更新现有文件
                </Button>
              </div>
            </div>

            {saveMode === 'new' ? (
              <div className="space-y-2">
                <label className="text-sm font-medium">文件名</label>
                <Input
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="输入文件名..."
                />
                <p className="text-xs text-muted-foreground">
                  文件将保存在本地，最多可保存20个文件
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-sm font-medium">选择文件</label>
                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择要更新的文件..." />
                  </SelectTrigger>
                  <SelectContent>
                    {existingFiles.map((file) => (
                      <SelectItem key={file.id} value={file.id}>
                        {file.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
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
