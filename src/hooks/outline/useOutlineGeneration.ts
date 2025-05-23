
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
      
      console.log("调用大纲AI函数，URL:", apiUrl);
      console.log("请求负载:", {
        customPromptLength: customPrompt.length,
        customPromptPreview: customPrompt.substring(0, 50) + "...",
        userId: user?.id || "未登录",
        outlinePromptProvided: !!settings?.outlinePrompt,
        outlineContextProvided: !!settings?.outlineContext
      });

      // 获取认证令牌
      let authToken = null;
      
      try {
        // 尝试从localStorage获取令牌
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
          console.log("成功从localStorage获取认证令牌");
        } else {
          console.warn("localStorage中未找到认证令牌");
          
          // 尝试从user对象获取令牌
          if (user && user.accessToken) {
            authToken = user.accessToken;
            console.log("成功从user对象获取认证令牌");
          }
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }
      
      if (!authToken) {
        console.error("未找到有效的认证令牌，用户可能未登录");
        toast.error('未找到有效的认证令牌，请重新登录');
        setIsGenerating(false);
        return;
      }
      
      console.log("准备调用边缘函数，认证令牌状态:", authToken ? "有效" : "无效");

      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);

      // 发送请求到边缘函数
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customPrompt,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext
        })
      });

      console.log("响应状态:", response.status, response.statusText);
      
      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
          console.error("获取错误响应文本失败:", e);
        }
        
        console.error("错误响应:", errorText);
        
        let errorMessage = '生成大纲失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        // 提供更具体的错误信息
        if (response.status === 401 || response.status === 403) {
          errorMessage = "认证失败，请重新登录";
        } else if (response.status === 404) {
          errorMessage = "边缘函数未找到，请确认服务已部署";
        } else if (response.status === 500) {
          errorMessage = `服务器错误: ${errorMessage}`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log("大纲生成成功，字符数:", data.outline?.length || 0);
      console.log("大纲预览:", data.outline?.substring(0, 100) + "...");
      
      setGeneratedOutline(data.outline || '');
      toast.success('大纲生成成功');
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error(`生成大纲失败: ${error instanceof Error ? error.message : '未知错误'}`);
      
      // 如果错误中包含API密钥相关信息，给出更明确的提示
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      if (errorMessage.includes('DeepSeek API') || errorMessage.includes('not configured')) {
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
