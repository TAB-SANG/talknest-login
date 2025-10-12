import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { supabase } from '@/integrations/supabase/client';

export function useDetailedOutlineGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const { user } = useAuth();
  const { settings } = useSettings();
  const { checkLimit } = useTokenCount();

  const triggerAIComplete = () => {
    window.dispatchEvent(new CustomEvent('ai-operation-complete'));
  };

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
  };

  const generateOutline = async (customPrompt: string, contexts: any[]) => {
    setIsGenerating(true);
    
    try {
      // 构建 prompt - 直接使用用户输入的提示词
      let fullPrompt = customPrompt;

      // 添加上下文
      const contextsData = contexts.map(ctx => ({
        type: ctx.type,
        content: ctx.content,
        name: ctx.name
      }));

      console.log('开始生成细纲:', {
        prompt: fullPrompt,
        contexts: contextsData,
        userId: user?.id
      });

      // 调用 Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: fullPrompt,
          contexts: contextsData,
          userId: user?.id
        }
      });

      if (error) {
        console.error('细纲生成失败:', error);
        toast.error(`生成细纲失败: ${error.message}`);
        setIsGenerating(false);
        return;
      }

      if (!data || !data.content) {
        console.error('API 返回数据为空');
        toast.error('生成细纲失败: 返回数据为空');
        setIsGenerating(false);
        return;
      }

      console.log('细纲生成成功');
      setGeneratedOutline(data.content);
      toast.success('细纲生成成功');
      
      // 触发AI完成事件
      triggerAIComplete();
      
      // 派发细纲生成完成事件
      window.dispatchEvent(new CustomEvent('detailed-outline-generation-complete', {
        detail: { content: data.content }
      }));
      
    } catch (error: any) {
      console.error('生成细纲失败:', error);
      
      // 更详细的错误信息
      let errorMessage = '生成细纲时发生错误';
      if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    openGenerateDialog,
    generateOutline,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline,
  };
}
