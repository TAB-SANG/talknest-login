
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';

export const useOutlineGeneration = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('大纲生成完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 打开生成大纲对话框
  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
  };

  // 生成大纲
  const generateOutline = async (customPrompt: string = '', contexts: any[] = []) => {
    if (!customPrompt.trim()) {
      toast.warning('请输入大纲要求');
      return;
    }

    // 检查token限制
    if (isLimitExceeded) {
      toast.error('您的Token使用配额已耗尽，无法生成大纲', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    if (checkLimit(1000)) { // 预估大纲生成token消耗
      toast.error('您的Token配额即将耗尽，无法进行大纲生成操作', {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return;
    }

    console.log('开始生成大纲，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsGenerating(true);
    
    try {
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/outline-ai`;
      
      // 构建上下文内容
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
      }

      console.log("调用大纲AI函数，URL:", apiUrl);
      console.log("请求负载:", {
        customPromptLength: customPrompt.length,
        customPromptPreview: customPrompt.substring(0, 50) + "...",
        userId: user?.id || "未登录",
        outlinePromptProvided: !!settings?.outlinePrompt,
        outlineContextProvided: !!settings?.outlineContext,
        contextsCount: contexts?.length || 0,
        contextContentLength: contextContent.length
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
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }
      
      if (!authToken) {
        console.warn("未找到有效的认证令牌，尝试继续请求");
      }
      
      console.log("准备调用边缘函数，认证令牌状态:", authToken ? "有效" : "无效");

      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      if (authToken) {
        headers.append('Authorization', `Bearer ${authToken}`);
      }

      // 发送请求到边缘函数
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customPrompt,
          userId: user?.id,
          outlinePrompt: settings?.outlinePrompt,
          outlineContext: settings?.outlineContext,
          additionalContext: contextContent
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
      
      const outline = data.outline || '';
      setGeneratedOutline(outline);
      
      if (outline) {
        console.log('大纲生成成功，内容长度:', outline.length);
        toast.success('大纲生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        
        // 自动切换到结果标签页 - 添加延迟确保状态更新完成
        setTimeout(() => {
          // 通过自定义事件通知对话框切换到结果页
          const switchTabEvent = new CustomEvent('outline-generation-complete', {
            detail: { outline }
          });
          window.dispatchEvent(switchTabEvent);
        }, 100);
      } else {
        toast.warning('大纲生成完成，但内容为空');
      }
    } catch (error) {
      console.error('生成大纲失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`生成大纲失败: ${errorMessage}`);
      
      // 如果错误中包含API密钥相关信息，给出更明确的提示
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
    setGeneratedOutline
  };
};
