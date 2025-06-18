import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { useAiFunctionTips } from '@/hooks/useAiFunctionTips';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

interface APIResponse {
  summary?: string;
  content?: string;
  tags?: string[];
  error?: string;
}

const getLastChapterContent = (novel: Novel): string => {
  if (!novel || !novel.chapters || novel.chapters.length === 0) {
    return '';
  }
  return novel.chapters[novel.chapters.length - 1].content || '';
};

const getAllChaptersContent = (novel: Novel): string => {
  if (!novel || !novel.chapters || novel.chapters.length === 0) {
    return '';
  }
  return novel.chapters.map(chapter => `第${novel.chapters.indexOf(chapter) + 1}章 ${chapter.title}\n\n${chapter.content || ''}`).join('\n\n---\n\n');
};

export default function useAiOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  const { showTip } = useAiFunctionTips();
  
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('AI操作完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  // 检查token限制的通用函数
  const checkTokenLimit = (operationName: string): boolean => {
    if (isLimitExceeded) {
      toast.error(`您的Token使用配额已耗尽，无法使用${operationName}`, {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return false;
    }

    if (checkLimit(500)) { // 预估最小token消耗
      toast.error(`您的Token配额即将耗尽，无法进行${operationName}操作`, {
        duration: 5000,
        action: {
          label: '去充值',
          onClick: () => {
            window.location.href = '/profile';
          }
        }
      });
      return false;
    }

    return true;
  };

  const generateSummary = async (novelId: string): Promise<string> => {
    if (!user) {
      toast.error('请先登录');
      return '';
    }

    // 检查token限制
    if (!checkTokenLimit('摘要生成')) {
      return '';
    }

    console.log('开始生成摘要，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsSummaryProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      // 获取所有章节内容
      const allChaptersContent = getAllChaptersContent(novel);
      
      if (!allChaptersContent.trim()) {
        throw new Error('小说暂无章节内容，无法生成摘要');
      }

      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/summary-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');

      console.log('调用摘要AI函数:', {
        novelId,
        userId: user.id,
        contentLength: allChaptersContent.length,
        chaptersCount: novel.chapters.length
      });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          content: allChaptersContent,
          lastSummary: novel.summary || '',
          userId: user.id,
          summaryPrompt: settings?.summaryPrompt,
          summaryContext: settings?.summaryContext
        })
      });

      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
          console.error("获取错误响应文本失败:", e);
        }
        
        console.error("错误响应:", errorText);
        
        let errorMessage = '生成摘要失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data: APIResponse = await response.json();

      if (data.summary) {
        // 更新小说摘要
        setNovels(prevNovels => 
          prevNovels.map(n => 
            n.id === novelId 
              ? { ...n, summary: data.summary, updatedAt: new Date() }
              : n
          )
        );
        
        // 同时更新localStorage
        const updatedNovels = novels.map(n => 
          n.id === novelId 
            ? { ...n, summary: data.summary, updatedAt: new Date() }
            : n
        );
        localStorage.setItem('novels', JSON.stringify(updatedNovels));
        
        toast.success('摘要生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        return data.summary;
      }

      if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('生成摘要失败:', error);
      toast.error(`生成摘要失败: ${error.message}`);
    } finally {
      setIsSummaryProcessing(false);
    }
    
    return '';
  };

  const generateNextChapter = async (novelId: string, prompt: string): Promise<string> => {
    if (!user) {
      toast.error('请先登录');
      return '';
    }

    if (!prompt.trim()) {
      toast.warning('请输入写作提示');
      return '';
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('writing')) {
      return '';
    }

    // 检查token限制
    if (!checkTokenLimit('章节生成')) {
      return '';
    }

    console.log('开始生成章节，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsWritingProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/writing-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');

      console.log('调用写作AI函数:', {
        prompt: prompt.substring(0, 50) + '...',
        summary: novel.summary ? novel.summary.substring(0, 50) + '...' : '无摘要',
        lastChapter: getLastChapterContent(novel) ? 'yes' : 'no',
        userId: user.id
      });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt,
          summary: novel.summary,
          lastChapter: getLastChapterContent(novel),
          userId: user.id,
          writingPrompt: settings?.writingPrompt,
          writingContext: settings?.writingContext
        })
      });

      console.log('写作AI响应状态:', response.status);

      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
          console.error("获取错误响应文本失败:", e);
        }
        
        console.error("错误响应:", errorText);
        
        let errorMessage = '生成章节内容失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data: APIResponse = await response.json();

      if (data.content) {
        console.log('章节内容生成成功，字符数:', data.content.length);
        toast.success('章节内容生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        return data.content;
      }

      if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('生成章节内容失败:', error);
      toast.error(`生成章节内容失败: ${error.message}`);
    } finally {
      setIsWritingProcessing(false);
    }
    
    return '';
  };

  const generateTagDimensions = async (prompt: string): Promise<string[]> => {
    if (!user) {
      toast.error('请先登录');
      return [];
    }

    if (!prompt.trim()) {
      toast.warning('请输入标签生成提示');
      return [];
    }

    // 显示AI功能提示，如果返回true说明显示了提示，暂停执行
    if (showTip('tags')) {
      return [];
    }

    // 检查token限制
    if (!checkTokenLimit('标签维度生成')) {
      return [];
    }

    console.log('开始生成标签维度，当前token使用情况:', `${totalTokens}/${tokenLimit}`);

    setIsTagsProcessing(true);
    
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/tags-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');

      console.log('调用标签AI函数:', {
        prompt: prompt.substring(0, 50) + '...',
        userId: user.id
      });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt,
          userId: user.id,
          tagsPrompt: settings?.tagsPrompt,
          tagsContext: settings?.tagsContext
        })
      });

      console.log('标签AI响应状态:', response.status);

      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = '无法获取错误详情';
          console.error("获取错误响应文本失败:", e);
        }
        
        console.error("错误响应:", errorText);
        
        let errorMessage = '生成标签维度失败';
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
          console.error("解析的错误数据:", errorData);
        } catch (e) {
          console.error("解析错误响应失败:", e);
          errorMessage = errorText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data: APIResponse = await response.json();

      if (data.tags && Array.isArray(data.tags)) {
        console.log('标签维度生成成功，数量:', data.tags.length);
        toast.success('标签维度生成成功');
        // 触发token使用量更新
        triggerAIComplete();
        return data.tags;
      }

      if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('生成标签维度失败:', error);
      toast.error(`生成标签维度失败: ${error.message}`);
    } finally {
      setIsTagsProcessing(false);
    }
    
    return [];
  };

  return {
    generateSummary,
    generateNextChapter,
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  };
}
