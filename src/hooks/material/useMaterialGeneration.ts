import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useMaterialGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedContent('');
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedContent('');
  };

  const generateMaterial = async (customPrompt: string, contexts: any[]) => {
    setIsGenerating(true);
    setGeneratedContent('');

    try {
      // 获取API密钥
      const apiKey = localStorage.getItem('SUCAI_DEEPSEEK_API_KEY');
      if (!apiKey) {
        toast.error('请先设置素材AI的API密钥');
        setIsGenerating(false);
        return;
      }

      // 准备上下文数据 - 确保每个context都有完整的结构
      const formattedContexts = contexts.map(ctx => ({
        type: ctx.type || 'info',
        content: ctx.content || String(ctx)
      }));

      // 调用素材AI edge function
      const { data, error } = await supabase.functions.invoke('sucai_ai', {
        body: {
          prompt: customPrompt,
          materialType: 'general',
          contexts: formattedContexts
        }
      });

      if (error) {
        console.error('AI生成错误:', error);
        toast.error('AI生成失败，请重试');
        setIsGenerating(false);
        return;
      }

      if (data && data.content) {
        setGeneratedContent(data.content);
        toast.success('素材生成成功');
      } else {
        toast.error('生成的内容为空');
      }
    } catch (error) {
      console.error('生成素材时出错:', error);
      toast.error('生成素材时出错');
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedContent,
    openGenerateDialog,
    generateMaterial,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedContent
  };
};
