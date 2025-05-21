
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { GeneratedOutline } from '@/types/outlineFile';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useCharacterCount } from '@/hooks/useCharacterCount';

export function useOutlineAi() {
  const [isGenerating, setIsGenerating] = useState(false);
  const { user } = useAuth();
  const { settings } = useSettings();
  const { checkLimit, updateCharacterCount } = useCharacterCount();

  // 生成大纲
  const generateOutline = async (prompt: string): Promise<GeneratedOutline | null> => {
    setIsGenerating(true);
    
    try {
      // 检查字符限制
      if (checkLimit(1000)) {
        throw new Error('您的字符使用配额已耗尽，请升级会员计划获取更多配额');
      }
      
      // 获取设置的大纲提示词和上下文环境
      const outlinePrompt = settings?.outlinePrompt || '你是一个小说大纲专家，请根据用户的要求创作一个结构清晰的小说大纲，包含主要章节和每章的关键情节。';
      const outlineContext = settings?.outlineContext || '';
      
      // 调用 Supabase Edge Function 生成大纲
      const { data, error } = await supabase.functions.invoke('outline-ai', {
        body: {
          prompt,
          userId: user?.id,
          outlinePrompt,
          outlineContext
        }
      });
      
      if (error) {
        throw error;
      }
      
      // 处理返回的数据
      const generatedOutline: GeneratedOutline = {
        id: crypto.randomUUID(),
        title: data.title || '新大纲',
        content: data.content
      };
      
      // 更新字符使用统计
      await updateCharacterCount(generatedOutline.content.length);
      
      return generatedOutline;
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error(error.message || '生成大纲失败，请重试');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateOutline,
    isGenerating
  };
}
