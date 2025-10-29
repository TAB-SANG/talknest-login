import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

// 分批生成配置
const IMITATION_TOTAL_WORDS = 20000; // 总字数上限
const WORDS_PER_SEGMENT = 2000; // 每段字数

export const useImitationGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [apiKey, setApiKey] = useState<string>('');
  const [generatedContent, setGeneratedContent] = useState<string>('');

  const openGenerateDialog = () => {
    setConversationHistory([]);
    setGeneratedContent('');
    setIsGenerateDialogOpen(true);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setConversationHistory([]);
    setGeneratedContent('');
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

  const generateBatch = async (
    batchNum: number,
    totalBatches: number,
    customPrompt: string,
    contexts: ContextItem[],
    previousContent: string
  ): Promise<string> => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const formattedContexts = contexts?.map(ctx => ({
      type: ctx.type,
      content: ctx.content || ''
    })) || [];

    // 构建本批次的prompt
    let batchPrompt = customPrompt;
    
    if (totalBatches > 1) {
      batchPrompt = `${customPrompt}\n\n【分段生成说明】\n这是第 ${batchNum}/${totalBatches} 段内容（每段约${WORDS_PER_SEGMENT}字，总共约${IMITATION_TOTAL_WORDS}字）。`;
      
      if (batchNum > 1 && previousContent) {
        batchPrompt += `\n\n【前文内容】\n${previousContent.slice(-500)}\n\n请继续生成后续内容，确保与前文衔接自然。`;
      } else {
        batchPrompt += `\n\n这是第一段，请开始生成内容。`;
      }
    }

    const { data, error } = await supabase.functions.invoke('fangxie_ai', {
      body: {
        prompt: batchPrompt,
        contexts: formattedContexts,
        userId: user?.id,
        batchInfo: totalBatches > 1 ? {
          current: batchNum,
          total: totalBatches,
          targetWords: WORDS_PER_SEGMENT
        } : undefined
      }
    });

    if (error) {
      console.error(`第${batchNum}批次生成失败:`, error);
      throw new Error(error.message || `第${batchNum}批次生成失败`);
    }

    if (!data?.content) {
      throw new Error(`第${batchNum}批次未收到生成结果`);
    }

    return data.content;
  };

  const generateImitation = async (
    prompt: string,
    contexts?: ContextItem[]
  ): Promise<string> => {
    setIsGenerating(true);
    setGeneratedContent('');
    
    try {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: prompt,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, userMessage]);

      // 计算需要的批次数
      const totalBatches = Math.ceil(IMITATION_TOTAL_WORDS / WORDS_PER_SEGMENT);
      let accumulatedContent = '';

      // 分批生成
      for (let i = 1; i <= totalBatches; i++) {
        toast.info(`正在生成第 ${i}/${totalBatches} 段...`);
        
        const batchContent = await generateBatch(
          i,
          totalBatches,
          prompt,
          contexts || [],
          accumulatedContent
        );
        
        accumulatedContent += batchContent + '\n\n';
        setGeneratedContent(accumulatedContent);
        
        toast.success(`第 ${i}/${totalBatches} 段生成完成`);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: accumulatedContent,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);

      toast.success('仿写内容生成完成！');
      return accumulatedContent;
    } catch (error: any) {
      console.error('生成仿写时出错:', error);
      toast.error(error.message || '生成失败');
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const continueConversation = async (message: string) => {
    await generateImitation(message);
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    generatedContent,
    openGenerateDialog,
    closeGenerateDialog,
    generateImitation,
    continueConversation,
    checkApiKey,
    apiKey,
    setApiKey
  };
};
