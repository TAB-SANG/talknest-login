
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';

export const useOutlineGeneration = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');

  // 打开生成大纲对话框
  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
  };

  // 生成大纲
  const generateOutline = async (customPrompt: string = '') => {
    if (!customPrompt.trim()) {
      toast.warning('请输入大纲要求');
      return;
    }

    setIsGenerating(true);
    
    try {
      // 获取完整的API URL
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/outline-ai`;
      
      console.log("Calling outline-ai function at:", apiUrl);
      console.log("With payload:", {
        customPrompt: customPrompt.substring(0, 20) + "...",
        userId: user?.id || null,
        outlinePromptProvided: !!settings?.outlinePrompt,
        outlineContextProvided: !!settings?.outlineContext
      });

      const authToken = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
      if (!authToken) {
        console.error("No auth token found");
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          customPrompt,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext
        })
      });

      console.log("Response status:", response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        
        let errorMessage = '生成大纲失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          console.error("Error parsing error response:", e);
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log("Outline generated successfully, characters:", data.outline?.length || 0);
      
      setGeneratedOutline(data.outline || '');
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

  // 关闭对话框
  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    openGenerateDialog,
    generateOutline,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline
  };
};
