
import { useState } from 'react';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';

export const useOutlineGeneration = (rules: OutlineRule[], selectedRules: OutlineRule[]) => {
  const { user } = useAuth();
  const { settings } = useSettings();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRuleSelectOpen, setIsRuleSelectOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');

  // 打开生成大纲对话框
  const openGenerateDialog = () => {
    if (rules.length === 0) {
      toast.warning('请先加载大纲规则文件');
      return;
    }
    
    setIsRuleSelectOpen(true);
    setGeneratedOutline('');
  };

  // 生成大纲
  const generateOutline = async (customPrompt: string = '') => {
    if (selectedRules.length === 0) {
      toast.warning('请至少选择一条规则');
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/outline-ai`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rules: selectedRules,
          customPrompt,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = '生成大纲失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // 如果解析失败，使用原始错误文本
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setGeneratedOutline(data.outline);
      toast.success('大纲生成成功');
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error(`生成大纲失败: ${error instanceof Error ? error.message : '未知错误'}`);
      
      // 如果错误中包含API密钥相关信息，给出更明确的提示
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      if (errorMessage.includes('DEEPSEEK_API_KEY') || errorMessage.includes('not configured')) {
        toast.error('DeepSeek API密钥未设置或无效，请检查Supabase Edge Function配置', {
          duration: 6000
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // 取消规则选择
  const cancelRuleSelection = () => {
    setIsRuleSelectOpen(false);
  };

  return {
    isGenerating,
    isRuleSelectOpen,
    generatedOutline,
    openGenerateDialog,
    generateOutline,
    cancelRuleSelection,
    setIsRuleSelectOpen,
    setGeneratedOutline
  };
};
