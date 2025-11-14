import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';
import { useSettings } from '@/contexts/SettingsContext';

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
  content?: string;
}

export const useImitationGeneration = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [apiKey, setApiKey] = useState<string>('');
  const [isMinimized, setIsMinimized] = useState(false);
  
  // 分批生成状态
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  const [accumulatedContent, setAccumulatedContent] = useState('');
  
  // 用于终止生成的标志
  const shouldAbortRef = useRef(false);

  const openGenerateDialog = () => {
    setConversationHistory([]);
    setIsGenerateDialogOpen(true);
    setIsMinimized(false);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setConversationHistory([]);
    setIsMinimized(false);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  const checkApiKey = async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('fangxie_ai', {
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

  const generateImitation = async (
    prompt: string,
    contexts?: ContextItem[],
    wordsPerChapter?: number,
    totalChapters?: number
  ): Promise<string> => {
    shouldAbortRef.current = false; // 重置终止标志
    setIsGenerating(true);
    setAccumulatedContent('');
    
    try {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: prompt,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      const { data: { user } } = await supabase.auth.getUser();
      
      // 如果指定了批量生成参数
      if (wordsPerChapter && totalChapters && totalChapters > 1) {
        setTotalBatches(totalChapters);
        setCurrentBatch(0);
        
        console.log(`开始分批生成仿写，共${totalChapters}批，每批${wordsPerChapter}字`);
        
        // 开始分批生成
        await generateBatch(1, totalChapters, prompt, contexts || [], '', wordsPerChapter, user?.id);
        
        return accumulatedContent;
      } else {
        // 单次生成
        const formattedContexts = contexts?.map(ctx => ({
          type: ctx.type,
          content: ctx.content || ''
        })) || [];

        // 记录AI调用日志 - 使用开发者面板中的系统提示词
        const systemPrompt = settings?.systemPrompts?.writing || getSystemPrompt('fangxie');
        logAiCall({
          aiFunction: 'fangxie',
          systemPrompt,
          userPrompt: prompt,
          contexts: formattedContexts,
          requestBody: {
            prompt,
            contexts: formattedContexts,
            userId: user?.id,
            systemPrompt,
            conversationHistory: conversationHistory.map(m => ({
              role: m.role,
              content: m.content
            }))
          }
        });

        const { data, error } = await supabase.functions.invoke('fangxie_ai', {
          body: {
            prompt,
            contexts: formattedContexts,
            userId: user?.id,
            conversationHistory: conversationHistory.map(m => ({
              role: m.role,
              content: m.content
            }))
          }
        });

        if (error) {
          console.error('AI生成失败:', error);
          throw new Error(error.message || 'AI生成失败');
        }

        if (!data?.content) {
          throw new Error('未收到生成结果');
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.content,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);

        return data.content;
      }
    } catch (error: any) {
      console.error('生成仿写时出错:', error);
      toast.error(error.message || '生成失败');
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * 分批生成函数
   */
  const generateBatch = async (
    batchNum: number,
    totalBatches: number,
    originalPrompt: string,
    contexts: ContextItem[],
    previousContent: string,
    wordsPerChapter: number,
    userId?: string
  ) => {
    // 检查是否需要终止
    if (shouldAbortRef.current) {
      console.log('仿写生成已被用户终止');
      return;
    }
    
    try {
      setCurrentBatch(batchNum);
      
      // 构建当前批次的提示
      let batchPrompt = originalPrompt;
      
      if (batchNum === 1) {
        // 第一批
        batchPrompt += `\n\n## 生成要求\n这是第${batchNum}章（共${totalBatches}章）\n每章字数: ${wordsPerChapter}字\n\n请生成第一章内容。`;
      } else {
        // 后续批次
        batchPrompt = `继续生成第${batchNum}章（共${totalBatches}章）。\n\n已生成的内容：\n${previousContent.slice(-1000)}\n\n请继续生成第${batchNum}章，约${wordsPerChapter}字，保持风格和逻辑的连贯性。`;
      }

      console.log(`生成第${batchNum}/${totalBatches}批...`);

      const formattedContexts = batchNum === 1 ? contexts.map(ctx => ({
        type: ctx.type,
        content: ctx.content || ''
      })) : [];

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'fangxie',
        userPrompt: batchPrompt,
        contexts: formattedContexts,
        requestBody: {
          prompt: batchPrompt,
          contexts: formattedContexts,
          userId: userId,
          batchInfo: {
            current: batchNum,
            total: totalBatches,
            targetWords: wordsPerChapter,
            chapterRange: `第${batchNum}章/共${totalBatches}章`
          }
        }
      });

      const { data, error } = await supabase.functions.invoke('fangxie_ai', {
        body: {
          prompt: batchPrompt,
          contexts: formattedContexts,
          userId: userId,
          batchInfo: {
            current: batchNum,
            total: totalBatches,
            targetWords: wordsPerChapter,
            chapterRange: `第${batchNum}章/共${totalBatches}章`
          }
        }
      });

      if (error) {
        console.error('API错误详情:', error);
        toast.error(`第${batchNum}章生成失败: ${error.message || '未知错误'}`);
        throw error;
      }

      if (!data || !data.content) {
        console.error('API返回数据为空');
        toast.error(`第${batchNum}章生成失败: API返回数据为空`);
        throw new Error('API返回数据为空');
      }

      const batchContent = data.content || '';
      const newAccumulatedContent = previousContent + (previousContent ? '\n\n' : '') + batchContent;
      
      setAccumulatedContent(newAccumulatedContent);
      
      console.log(`第${batchNum}章生成完成，字数: ${batchContent.length}`);
      toast.success(`第${batchNum}/${totalBatches}章生成完成`);

      // 如果还有下一批，继续生成
      if (batchNum < totalBatches) {
        // 等待一小段时间，避免API限流
        await new Promise(resolve => setTimeout(resolve, 1000));
        await generateBatch(
          batchNum + 1,
          totalBatches,
          originalPrompt,
          contexts,
          newAccumulatedContent,
          wordsPerChapter,
          userId
        );
      } else {
        // 所有批次完成
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: newAccumulatedContent,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        toast.success('仿写生成完成！');
        setIsGenerating(false);
      }
    } catch (error: any) {
      console.error(`第${batchNum}章生成失败:`, error);
      const errorMessage = error?.message || error?.toString() || '未知错误';
      toast.error(`第${batchNum}章生成失败: ${errorMessage}`);
      setIsGenerating(false);
      throw error;
    }
  };

  const continueConversation = async (message: string) => {
    await generateImitation(message);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    currentBatch,
    totalBatches,
    isMinimized,
    openGenerateDialog,
    closeGenerateDialog,
    generateImitation,
    continueConversation,
    checkApiKey,
    apiKey,
    setApiKey,
    minimizeDialog,
    restoreDialog,
    abortGeneration: () => {
      shouldAbortRef.current = true;
      setIsGenerating(false);
      toast.info('已终止仿写生成');
    },
  };
};
