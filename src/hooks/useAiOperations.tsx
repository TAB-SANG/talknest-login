
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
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

export default function useAiOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const { user } = useAuth();
  const { settings } = useSettings();
  
  const [isSummaryProcessing, setIsSummaryProcessing] = useState(false);
  const [isWritingProcessing, setIsWritingProcessing] = useState(false);
  const [isTagsProcessing, setIsTagsProcessing] = useState(false);

  // 触发AI操作完成事件
  const triggerAIComplete = () => {
    console.log('AI操作完成，触发token更新事件');
    const event = new CustomEvent('ai-operation-complete');
    window.dispatchEvent(event);
  };

  const generateSummary = async (novelId: string): Promise<string> => {
    if (!user) {
      toast.error('请先登录');
      return '';
    }

    setIsSummaryProcessing(true);
    
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/summary-ai`;

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          novelId,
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
        setNovels(prevNovels => 
          prevNovels.map(n => 
            n.id === novelId 
              ? { ...n, summary: data.summary }
              : n
          )
        );
        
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
