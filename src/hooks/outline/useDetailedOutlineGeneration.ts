import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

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
  const [volumeCount, setVolumeCount] = useState(5); // 默认5卷
  const [wordsPerVolume, setWordsPerVolume] = useState(3000); // 默认每卷3000字
  const [isMinimized, setIsMinimized] = useState(false);
  
  // 分批生成状态
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  const [accumulatedContent, setAccumulatedContent] = useState('');
  
  // 用于终止生成的标志
  const shouldAbortRef = useRef(false);

  const openGenerateDialog = () => {
    setIsGenerateDialogOpen(true);
    setGeneratedOutline('');
    setConversationHistory([]);
    setTotalChapters(1000);
    setTotalNovelWords(1000000);
    setVolumeCount(5);
    setWordsPerVolume(3000);
    setIsMinimized(false);
  };

  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
    setIsMinimized(false);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  const startGeneration = async (customPrompt: string, contexts: ContextItem[]) => {
    shouldAbortRef.current = false; // 重置终止标志
    setIsGenerating(true);
    setAccumulatedContent('');
    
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

      // 计算总批次数（使用配置的卷数）
      const batches = volumeCount;
      setTotalBatches(batches);
      setCurrentBatch(0);

      console.log(`开始分批生成卷岗，共${batches}卷，每卷${wordsPerVolume}字`);

      // 构建上下文数组
      const contextsArray = [];
      if (contextContent) {
        contextsArray.push({
          type: 'additional_context',
          content: contextContent
        });
      }

      // 开始分批生成
      await generateBatch(1, batches, customPrompt, outlineContent, contextsArray, '');
    } catch (error: any) {
      console.error('生成细纲失败:', error);
      const errorMessage = error?.message || error?.toString() || '未知错误';
      toast.error(`生成细纲失败: ${errorMessage}`);
      setIsGenerating(false);
    }
  };

  /**
   * 分卷生成函数
   */
  const generateBatch = async (
    batchNum: number,
    totalBatches: number,
    originalPrompt: string,
    outlineContent: string,
    contextsArray: any[],
    previousContent: string
  ) => {
    // 检查是否需要终止
    if (shouldAbortRef.current) {
      console.log('卷岗生成已被用户终止');
      setIsGenerating(false);
      return;
    }
    
    try {
      setCurrentBatch(batchNum);
      
      // 构建当前批次的提示
      let batchPrompt = originalPrompt;
      
      if (batchNum === 1) {
        // 第一卷：包含完整的需求和大纲
        if (outlineContent) {
          batchPrompt += `\n\n## 大纲内容\n${outlineContent}`;
        }
        batchPrompt += `\n\n## 生成要求\n这是卷岗的第${batchNum}卷（共${totalBatches}卷）\n期望小说总章节数: ${totalChapters}\n期望小说总字数: ${totalNovelWords}\n当前卷字数: ${wordsPerVolume}字\n\n请开始生成卷岗的第一卷内容。`;
      } else {
        // 后续卷：提供已生成的内容和继续指令
        batchPrompt = `继续生成卷岗的第${batchNum}卷（共${totalBatches}卷）。\n\n已生成的内容：\n${previousContent.slice(-1000)}\n\n请继续生成后续${wordsPerVolume}字的卷岗内容，保持风格和逻辑的连贯性。`;
      }

      console.log(`生成第${batchNum}/${totalBatches}卷...`, { 
        promptLength: batchPrompt.length,
        userId: user?.id 
      });

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'xigang',
        systemPrompt: getSystemPrompt('xigang'),
        userPrompt: batchPrompt,
        contexts: batchNum === 1 ? contextsArray : [],
        requestBody: {
          prompt: batchPrompt,
          contexts: batchNum === 1 ? contextsArray : [],
          userId: user?.id,
          batchInfo: {
            current: batchNum,
            total: totalBatches,
            targetWords: wordsPerVolume,
            chapterRange: `第${batchNum}卷/${totalBatches}`
          }
        }
      });

      const { data, error } = await supabase.functions.invoke('xigang_ai', {
        body: {
          prompt: batchPrompt,
          contexts: batchNum === 1 ? contextsArray : [],
          userId: user?.id,
          batchInfo: {
            current: batchNum,
            total: totalBatches,
            targetWords: wordsPerVolume,
            chapterRange: `第${batchNum}卷/${totalBatches}`
          }
        }
      });

      console.log(`第${batchNum}批API响应:`, { data, error });

      if (error) {
        console.error('API错误详情:', error);
        toast.error(`第${batchNum}卷生成失败: ${error.message || '未知错误'}`);
        throw error;
      }

      if (!data || !data.content) {
        console.error('API返回数据为空');
        toast.error(`第${batchNum}卷生成失败: API返回数据为空`);
        throw new Error('API返回数据为空');
      }

      const batchContent = data.content || '';
      const newAccumulatedContent = previousContent + '\n\n' + batchContent;
      
      setAccumulatedContent(newAccumulatedContent);
      setGeneratedOutline(newAccumulatedContent);
      
      console.log(`第${batchNum}卷生成完成，字数: ${batchContent.length}`);
      toast.success(`第${batchNum}/${totalBatches}卷生成完成`);

      // 如果还有下一批，继续生成
      if (batchNum < totalBatches) {
        // 等待一小段时间，避免API限流
        await new Promise(resolve => setTimeout(resolve, 1000));
        await generateBatch(
          batchNum + 1,
          totalBatches,
          originalPrompt,
          outlineContent,
          contextsArray,
          newAccumulatedContent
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
        toast.success('卷岗生成完成！');
        setIsGenerating(false);
      }
    } catch (error: any) {
      console.error(`第${batchNum}卷生成失败:`, error);
      const errorMessage = error?.message || error?.toString() || '未知错误';
      toast.error(`第${batchNum}卷生成失败: ${errorMessage}`);
      setIsGenerating(false);
      throw error;
    }
  };

  const continueConversation = async (message: string, history: Message[]) => {
    setIsGenerating(true);

    try {
      console.log('继续对话...', { messageLength: message.length, historyCount: history.length });

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'xigang',
        systemPrompt: getSystemPrompt('xigang'),
        userPrompt: message,
        contexts: history.map(msg => ({
          type: `对话-${msg.role}`,
          content: msg.content
        })),
        requestBody: {
          prompt: message,
          contexts: history.map(msg => ({
            type: msg.role,
            content: msg.content
          })),
          userId: user?.id
        }
      });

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
    volumeCount,
    wordsPerVolume,
    currentBatch,
    totalBatches,
    isMinimized,
    setTotalChapters,
    setTotalNovelWords,
    setVolumeCount,
    setWordsPerVolume,
    openGenerateDialog,
    closeGenerateDialog,
    startGeneration,
    continueConversation,
    minimizeDialog,
    restoreDialog,
    abortGeneration: () => {
      shouldAbortRef.current = true;
      setIsGenerating(false);
      toast.info('已终止卷岗生成');
    },
  };
};
