import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ContextItem {
  id: string;
  type: string;
  name: string;
  content?: string;
}

export const useSummaryGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiKey, setApiKey] = useState<string>('');

  const checkApiKey = async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('zhaiyao_ai', {
        body: { checkApiKey: true }
      });

      if (error) {
        console.error('检查API密钥失败:', error);
        return false;
      }

      return data?.hasApiKey || false;
    } catch (error) {
      console.error('检查API密钥时出错:', error);
      return false;
    }
  };

  const generateSummary = async (
    prompt: string,
    contexts?: ContextItem[]
  ): Promise<string> => {
    setIsGenerating(true);
    try {
      // 获取当前用户ID
      const { data: { user } } = await supabase.auth.getUser();
      
      // 格式化上下文
      const formattedContexts = contexts?.map(ctx => ({
        type: ctx.type,
        content: ctx.content || ''
      })) || [];

      const { data, error } = await supabase.functions.invoke('zhaiyao_ai', {
        body: {
          prompt,
          contexts: formattedContexts,
          userId: user?.id
        }
      });

      if (error) {
        console.error('AI生成失败:', error);
        throw new Error(error.message || 'AI生成失败');
      }

      if (!data?.summary) {
        throw new Error('未收到生成结果');
      }

      return data.summary;
    } catch (error: any) {
      console.error('生成摘要时出错:', error);
      toast.error(error.message || '生成失败');
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    generateSummary,
    checkApiKey,
    apiKey,
    setApiKey
  };
};
