import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { useAuth } from '@/hooks/useAuth';
import TagGenerationForm from './TagGenerationForm';
import TagDisplayArea from './TagDisplayArea';
import SaveToFileDialog from './SaveToFileDialog';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import AiFunctionTipDialog from '@/components/ai/AiFunctionTipDialog';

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
  const { currentTip, showTip, closeTip, getFunctionName } = useAiFunctionTips();
  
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

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('tags')) {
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
            <TagGenerationForm
              promptText={promptText}
              setPromptText={setPromptText}
              onGenerate={generateTags}
              isGenerating={isGenerating}
              isUserLoggedIn={!!user}
            />

            <TagDisplayArea
              generatedTags={generatedTags}
              onTagDelete={handleTagDelete}
              onSaveToFile={handleSaveToFile}
            />
          </div>
        </DialogContent>
      </Dialog>

      <SaveToFileDialog
        open={isSaveDialogOpen}
        onOpenChange={setIsSaveDialogOpen}
        saveMode={saveMode}
        setSaveMode={setSaveMode}
        newFileName={newFileName}
        setNewFileName={setNewFileName}
        selectedFileId={selectedFileId}
        setSelectedFileId={setSelectedFileId}
        existingFiles={existingFiles}
        onConfirmSave={confirmSaveToFile}
      />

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
