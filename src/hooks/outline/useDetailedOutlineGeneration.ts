import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ContextItem {
  id: string;
  type: string;
  name: string;
  description?: string;
  content?: string;
}

export const useDetailedOutlineGeneration = () => {
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [totalChapters, setTotalChapters] = useState(1000);
  const [totalNovelWords, setTotalNovelWords] = useState(1000000);
  
  // 固定的细纲生成策略
  const OUTLINE_TOTAL_WORDS = 20000; // 细纲固定2万字
  const WORDS_PER_SEGMENT = 2000; // 固定每段2000字

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setConversationHistory([]);
    setTotalChapters(1000);
    setTotalNovelWords(1000000);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
  };

  const startGeneration = async (customPrompt: string, contexts: ContextItem[]) => {
    setIsGenerating(true);
    
    try {
      // 从contexts中提取大纲内容
      const outlineContext = contexts.find(ctx => ctx.type === 'outline');
      const outlineContent = outlineContext?.content || '';

      // 构建其他上下文
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts
          .filter(ctx => ctx.type !== 'outline')
          .map(ctx => `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`)
          .join('\n');
      }

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: customPrompt,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      // 构建完整的提示内容
      let fullPrompt = customPrompt;
      if (outlineContent) {
        fullPrompt += `\n\n## 大纲内容\n${outlineContent}`;
      }
      fullPrompt += `\n\n## 生成要求\n期望小说总章节数: ${totalChapters}\n期望小说总字数: ${totalNovelWords}\n细纲总字数: ${OUTLINE_TOTAL_WORDS}\n每段字数: ${WORDS_PER_SEGMENT}`;

      // 构建上下文数组
      const contextsArray = [];
      if (contextContent) {
        contextsArray.push({
          type: 'additional_context',
          content: contextContent
        });
      }

      console.log('开始调用细纲生成API...', { 
        promptLength: fullPrompt.length,
        contextsCount: contextsArray.length,
        userId: user?.id 
      });

      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: fullPrompt,
          contexts: contextsArray,
          userId: user?.id,
        }
      });

      console.log('API响应:', { data, error });

      if (error) {
        console.error('API错误详情:', error);
        toast.error(`生成失败: ${error.message || '未知错误'}`);
        throw error;
      }

      if (!data) {
        console.error('API返回数据为空');
        toast.error('生成失败: API返回数据为空');
        return;
      }

      const outline = data.content || '';
      console.log('生成的细纲长度:', outline.length);
      
      if (outline) {
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: outline,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        setGeneratedOutline(outline);
        toast.success('细纲生成成功');
      } else {
        console.warn('生成的细纲内容为空');
        toast.warning('生成的细纲内容为空');
      }
    } catch (error: any) {
      console.error('生成细纲失败:', error);
      const errorMessage = error?.message || error?.toString() || '未知错误';
      toast.error(`生成细纲失败: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const continueConversation = async (message: string, history: Message[]) => {
    setIsGenerating(true);

    try {
      console.log('继续对话...', { messageLength: message.length, historyCount: history.length });

      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: message,
          contexts: history.map(msg => ({
            type: msg.role,
            content: msg.content
          })),
          userId: user?.id,
        }
      });

      console.log('对话API响应:', { data, error });

      if (error) {
        console.error('对话API错误:', error);
        toast.error(`回复失败: ${error.message || '未知错误'}`);
        throw error;
      }

      if (!data) {
        console.error('对话API返回数据为空');
        toast.error('回复失败: API返回数据为空');
        return;
      }

      const content = data.content || '';
      console.log('回复内容长度:', content.length);
      
      if (content) {
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: content,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        setGeneratedOutline(content);
        toast.success('回复生成成功');
      } else {
        console.warn('回复内容为空');
        toast.warning('回复内容为空');
      }
    } catch (error: any) {
      console.error('继续对话失败:', error);
      const errorMessage = error?.message || error?.toString() || '未知错误';
      toast.error(`继续对话失败: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    conversationHistory,
    totalChapters,
    totalNovelWords,
    setTotalChapters,
    setTotalNovelWords,
    openGenerateDialog,
    closeGenerateDialog,
    startGeneration,
    continueConversation,
  };
};
