import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { Novel, NovelChapter } from '@/types/novel';

const useAiOperations = (novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);

  // Function to generate a summary for a novel
  const generateSummary = async (novelId: string) => {
    const novel = novels.find(n => n.id === novelId);
    if (!novel) {
      toast.error('小说不存在');
      return '';
    }

    // 获取所有章节的内容并按创建时间排序
    const content = novel.chapters
      .sort((a, b) => {
        // 使用创建时间来排序，而不是order属性
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
      .map(chapter => chapter.content)
      .join('\n');

    if (!content) {
      toast.warning('小说内容为空，无法生成摘要');
      return '';
    }

    try {
      setIsSummaryProcessing(true);
      
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/summary-ai`;
      
      // 从localStorage获取令牌
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
        } else {
          toast.error('未找到有效的认证令牌，请重新登录');
          throw new Error('认证令牌未找到');
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
        throw new Error('认证令牌获取失败');
      }

      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);
      
      console.log('准备调用摘要AI函数，URL:', apiUrl);
      console.log('请求内容长度:', content.length);
      console.log('请求用户ID:', user?.id || '未登录');
      
      // 发送API请求
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          content,
          lastSummary: novel.summary || '',
          userId: user?.id,
          summaryPrompt: settings?.summaryPrompt,
          summaryContext: settings?.summaryContext
        })
      });

      console.log('摘要AI响应状态:', response.status, response.statusText);

      if (!response.ok) {
        let errorMessage = '生成摘要失败';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          const text = await response.text();
          errorMessage = text || errorMessage;
        }
        
        if (response.status === 404) {
          errorMessage = '边缘函数未找到，请确认服务已部署';
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const summary = data.summary || '';

      // 使用函数式setState更新小说摘要
      setNovels(prevNovels => prevNovels.map(n => {
        if (n.id === novelId) {
          return { ...n, summary: summary };
        }
        return n;
      }));

      toast.success('摘要生成成功');
      return summary;
    } catch (error) {
      console.error('摘要生成失败:', error);
      toast.error(`摘要生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return '';
    } finally {
      setIsSummaryProcessing(false);
    }
  };

  // Function to generate the next chapter for a novel
  const generateNextChapter = async (novelId: string, prompt: string) => {
    const novel = novels.find(n => n.id === novelId);
    if (!novel) {
      toast.error('小说不存在');
      return '';
    }

    // 获取最新一章的内容（按创建时间排序）
    const lastChapter = novel.chapters.length > 0 ? 
      novel.chapters.sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })[0] : null;
    
    const lastContent = lastChapter ? lastChapter.content : '';
    
    try {
      setIsWritingProcessing(true);

      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;
      
      // 从localStorage获取令牌
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem(`sb-${projectId}-auth-token`);
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
        } else {
          toast.error('未找到有效的认证令牌，请重新登录');
          throw new Error('认证令牌未找到');
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
        throw new Error('认证令牌获取失败');
      }

      console.log('准备调用写作AI函数，URL:', apiUrl);
      console.log('请求提示词长度:', prompt.length);
      console.log('最新一章内容长度:', lastContent.length);
      console.log('请求用户ID:', user?.id || '未登录');
      console.log('写作提示词已提供:', !!settings?.writingPrompt);
      console.log('写作上下文环境已提供:', !!settings?.writingContext);
      console.log('认证令牌状态:', authToken ? '有效' : '无效');
      
      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);
      
      // 发送API请求
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt,
          summary: novel.summary || '',
          lastChapter: lastContent,
          userId: user?.id,
          writingPrompt: settings?.writingPrompt,
          writingContext: settings?.writingContext
        })
      });

      console.log('写作AI响应状态:', response.status, response.statusText);

      if (!response.ok) {
        let errorMessage = '生成章节内容失败';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          console.error('错误响应数据:', errorData);
        } catch (e) {
          const text = await response.text();
          errorMessage = text || errorMessage;
          console.error('无法解析错误响应:', e, '原始响应:', text);
        }
        
        if (response.status === 404) {
          errorMessage = '边缘函数未找到，请确认服务已部署';
        } else if (response.status === 401 || response.status === 403) {
          errorMessage = '认证失败，请重新登录';
        } else if (response.status === 500 && errorMessage.includes('xiezuoDEEPSEEK_API_KEY')) {
          errorMessage = 'DeepSeek API密钥未设置或无效，请检查Supabase Edge Function配置';
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const content = data.content || '';
      
      console.log('章节内容生成成功, 长度:', content.length);
      console.log('内容前100字符:', content.substring(0, 100) + '...');

      return content;
    } catch (error) {
      console.error('章节生成失败:', error);
      toast.error(`章节生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return '';
    } finally {
      setIsWritingProcessing(false);
    }
  };
  
  // Function to generate tag dimensions
  const generateTagDimensions = async (prompt: string) => {
    try {
      setIsTagsProcessing(true);
      
      // 使用固定的项目ID构建完整API URL
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/tags-ai`;
      
      // 从localStorage获取令牌
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
        } else {
          toast.error('未找到有效的认证令牌，请重新登录');
          throw new Error('认证令牌未找到');
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
        throw new Error('认证令牌获取失败');
      }
      
      // 创建请求头
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      headers.append('Authorization', `Bearer ${authToken}`);
      
      // 从localStorage获取标签维度上下文
      const tagDimensionsContext = localStorage.getItem('tagDimensionsKnowledgeBase') || '';
      
      // 发送API请求
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt,
          tagsContext: tagDimensionsContext,
          tagsPrompt: settings?.tagsPrompt,
          userId: user?.id
        })
      });
      
      if (!response.ok) {
        let errorMessage = '生成标签维度失败';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          const text = await response.text();
          errorMessage = text || errorMessage;
        }
        
        if (response.status === 404) {
          errorMessage = '边缘函数未找到，请确认服务已部署';
        }
        
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      return data.tags || [];
      
    } catch (error) {
      console.error('标签维度生成失败:', error);
      toast.error(`标签维度生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
      return [];
    } finally {
      setIsTagsProcessing(false);
    }
  };
  
  return {
    generateSummary,
    generateNextChapter: async (novelId: string, prompt: string) => {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        toast.error('小说不存在');
        return '';
      }

      // 获取最新一章的内容（按创建时间排序）
      const lastChapter = novel.chapters.length > 0 ? 
        novel.chapters.sort((a, b) => {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        })[0] : null;
      
      const lastContent = lastChapter ? lastChapter.content : '';
      
      try {
        setIsWritingProcessing(true);

        // 使用固定的项目ID构建完整API URL
        const projectId = 'fsbrmyqvzfbndwtkiugd';
        const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;
        
        // 从localStorage获取令牌
        let authToken = null;
        try {
          const tokenStr = localStorage.getItem(`sb-${projectId}-auth-token`);
          if (tokenStr) {
            const tokenData = JSON.parse(tokenStr);
            authToken = tokenData.access_token;
          } else {
            toast.error('未找到有效的认证令牌，请重新登录');
            throw new Error('认证令牌未找到');
          }
        } catch (tokenError) {
          console.error("获取认证令牌失败:", tokenError);
          throw new Error('认证令牌获取失败');
        }

        console.log('准备调用写作AI函数，URL:', apiUrl);
        console.log('请求提示词长度:', prompt.length);
        console.log('最新一章内容长度:', lastContent.length);
        console.log('请求用户ID:', user?.id || '未登录');
        console.log('写作提示词已提供:', !!settings?.writingPrompt);
        console.log('写作上下文环境已提供:', !!settings?.writingContext);
        console.log('认证令牌状态:', authToken ? '有效' : '无效');
        
        // 创建请求头
        const headers = new Headers();
        headers.append('Content-Type', 'application/json');
        headers.append('Authorization', `Bearer ${authToken}`);
        
        // 发送API请求
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            prompt,
            summary: novel.summary || '',
            lastChapter: lastContent,
            userId: user?.id,
            writingPrompt: settings?.writingPrompt,
            writingContext: settings?.writingContext
          })
        });

        console.log('写作AI响应状态:', response.status, response.statusText);

        if (!response.ok) {
          let errorMessage = '生成章节内容失败';
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
            console.error('错误响应数据:', errorData);
          } catch (e) {
            const text = await response.text();
            errorMessage = text || errorMessage;
            console.error('无法解析错误响应:', e, '原始响应:', text);
          }
          
          if (response.status === 404) {
            errorMessage = '边缘函数未找到，请确认服务已部署';
          } else if (response.status === 401 || response.status === 403) {
            errorMessage = '认证失败，请重新登录';
          } else if (response.status === 500 && errorMessage.includes('xiezuoDEEPSEEK_API_KEY')) {
            errorMessage = 'DeepSeek API密钥未设置或无效，请检查Supabase Edge Function配置';
          }
          
          throw new Error(errorMessage);
        }

        const data = await response.json();
        const content = data.content || '';
        
        console.log('章节内容生成成功, 长度:', content.length);
        console.log('内容前100字符:', content.substring(0, 100) + '...');

        return content;
      } catch (error) {
        console.error('章节生成失败:', error);
        toast.error(`章节生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
        return '';
      } finally {
        setIsWritingProcessing(false);
      }
    },
    generateTagDimensions: async (prompt: string) => {
      try {
        setIsTagsProcessing(true);
        
        // 使用固定的项目ID构建完整API URL
        const projectId = 'fsbrmyqvzfbndwtkiugd';
        const apiUrl = `https://${projectId}.supabase.co/functions/v1/tags-ai`;
        
        // 从localStorage获取令牌
        let authToken = null;
        try {
          const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
          if (tokenStr) {
            const tokenData = JSON.parse(tokenStr);
            authToken = tokenData.access_token;
          } else {
            toast.error('未找到有效的认证令牌，请重新登录');
            throw new Error('认证令牌未找到');
          }
        } catch (tokenError) {
          console.error("获取认证令牌失败:", tokenError);
          throw new Error('认证令牌获取失败');
        }
        
        // 创建请求头
        const headers = new Headers();
        headers.append('Content-Type', 'application/json');
        headers.append('Authorization', `Bearer ${authToken}`);
        
        // 从localStorage获取标签维度上下文
        const tagDimensionsContext = localStorage.getItem('tagDimensionsKnowledgeBase') || '';
        
        // 发送API请求
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            prompt,
            tagsContext: tagDimensionsContext,
            tagsPrompt: settings?.tagsPrompt,
            userId: user?.id
          })
        });
        
        if (!response.ok) {
          let errorMessage = '生成标签维度失败';
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (e) {
            const text = await response.text();
            errorMessage = text || errorMessage;
          }
          
          if (response.status === 404) {
            errorMessage = '边缘函数未找到，请确认服务已部署';
          }
          
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        return data.tags || [];
        
      } catch (error) {
        console.error('标签维度生成失败:', error);
        toast.error(`标签维度生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
        return [];
      } finally {
        setIsTagsProcessing(false);
      }
    },
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  };
};

export default useAiOperations;
