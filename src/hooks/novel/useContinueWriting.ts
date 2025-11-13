import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { GenerationSettings, getDefaultGenerationSettings, ContextType, CONTEXT_PRIORITY } from '@/types/generation';
import { estimateTokens, autoTrimContexts, ContextContent } from '@/utils/tokenEstimator';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface LoadingStep {
  id: string;
  name: string;
  status: 'pending' | 'loading' | 'success' | 'skipped' | 'error';
  details?: string;
}

export interface ContinueWritingProgress {
  status: 'idle' | 'preparing' | 'generating' | 'success' | 'error';
  currentTokens: number;
  maxTokens: number;
  error?: string;
  loadingSteps?: LoadingStep[];
}

export function useContinueWriting() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<ContinueWritingProgress>({
    status: 'idle',
    currentTokens: 0,
    maxTokens: 0
  });
  const [generatedContent, setGeneratedContent] = useState('');
  const [settings, setSettings] = useState<GenerationSettings>(getDefaultGenerationSettings());
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  
  // 用于终止生成的标志
  const shouldAbortRef = useRef(false);

  /**
   * 准备上下文内容
   */
  const prepareContexts = (
    currentChapterOutline: string,
    previousChapters: string[],
    previousChapterOutlines: string[],
    nextChapterOutlines: string[],
    previousSummaries: string[],
    detailedOutline: string,
    mainOutline: string,
    layeredSummaries: string,
    imitationContent: string,
    materialContent: string
  ): ContextContent[] => {
    const contexts: ContextContent[] = [];

    // 1. 当前章节章纲（最高优先级）
    if (currentChapterOutline) {
      contexts.push({
        type: 'chapterOutline',
        content: currentChapterOutline,
        priority: CONTEXT_PRIORITY.chapterOutline
      });
    }

    // 2. 最近N章完整内容
    if (previousChapters.length > 0) {
      contexts.push({
        type: 'recentChapters',
        content: previousChapters.join('\n\n---\n\n'),
        priority: CONTEXT_PRIORITY.recentChapters
      });
    }

    // 3. 前N章章纲
    if (previousChapterOutlines.length > 0) {
      contexts.push({
        type: 'previousChapterOutlines',
        content: previousChapterOutlines.join('\n\n'),
        priority: CONTEXT_PRIORITY.previousChapterOutlines
      });
    }

    // 4. 前后M章章纲
    if (nextChapterOutlines.length > 0) {
      contexts.push({
        type: 'nearbyChapterOutlines',
        content: nextChapterOutlines.join('\n\n'),
        priority: CONTEXT_PRIORITY.nearbyChapterOutlines
      });
    }

    // 5. 前N章摘要
    if (previousSummaries.length > 0) {
      contexts.push({
        type: 'previousSummaries',
        content: previousSummaries.join('\n\n'),
        priority: CONTEXT_PRIORITY.previousSummaries
      });
    }

    // 6. 相关细纲片段
    if (detailedOutline) {
      contexts.push({
        type: 'detailedOutline',
        content: detailedOutline,
        priority: CONTEXT_PRIORITY.detailedOutline
      });
    }

    // 7. 完整大纲
    if (mainOutline) {
      contexts.push({
        type: 'outline',
        content: mainOutline,
        priority: CONTEXT_PRIORITY.outline
      });
    }

    // 8. 分层摘要
    if (layeredSummaries) {
      contexts.push({
        type: 'layeredSummaries',
        content: layeredSummaries,
        priority: CONTEXT_PRIORITY.layeredSummaries
      });
    }

    // 9. 仿写库内容
    if (imitationContent) {
      contexts.push({
        type: 'imitationContent',
        content: imitationContent,
        priority: CONTEXT_PRIORITY.imitationContent
      });
    }

    // 10. 素材库内容
    if (materialContent) {
      contexts.push({
        type: 'materialContent',
        content: materialContent,
        priority: CONTEXT_PRIORITY.materialContent
      });
    }

    return contexts;
  };

  /**
   * 生成续写内容
   */
  const continueWriting = async (
    currentChapterOutline: string,
    previousChapters: string[],
    previousChapterOutlines: string[],
    nextChapterOutlines: string[],
    previousSummaries: string[],
    detailedOutline: string,
    mainOutline: string,
    layeredSummaries: string,
    imitationContent: string,
    materialContent: string,
    customSettings?: Partial<GenerationSettings>,
    foundFiles?: {
      outline?: string;
      detailedOutline?: string;
      chapterOutline?: string;
      summary?: string;
    }
  ): Promise<string> => {
    setIsGenerating(true);
    
    // 初始化所有步骤
    const initialSteps: LoadingStep[] = [
      { id: 'outline', name: '大纲', status: 'pending' },
      { id: 'detailedOutline', name: '细纲', status: 'pending' },
      { id: 'chapterOutline', name: '章纲', status: 'pending' },
      { id: 'previousChapters', name: '前N章内容', status: 'pending' },
      { id: 'previousChapterOutlines', name: '前N章章纲', status: 'pending' },
      { id: 'nextChapterOutlines', name: '后N章章纲', status: 'pending' },
      { id: 'previousSummaries', name: '前N章摘要', status: 'pending' },
      { id: 'imitationContent', name: '仿写库', status: 'pending' },
      { id: 'materialContent', name: '素材库', status: 'pending' },
    ];

    setProgress({
      status: 'preparing',
      currentTokens: 0,
      maxTokens: customSettings?.maxContextTokens || settings.maxContextTokens,
      loadingSteps: initialSteps
    });

    // 更新步骤状态的辅助函数
    const updateStep = (stepId: string, status: LoadingStep['status'], details?: string) => {
      setProgress(prev => ({
        ...prev,
        loadingSteps: prev.loadingSteps?.map(step => 
          step.id === stepId ? { ...step, status, details } : step
        )
      }));
    };

    try {
      // 1. 大纲步骤 - 根据配置和文件匹配结果判断
      const enableOutline = customSettings?.enableOutlineReading ?? settings.enableOutlineReading;
      if (!enableOutline) {
        updateStep('outline', 'skipped', '未配置');
      } else if (!foundFiles?.outline) {
        updateStep('outline', 'error', '未找到同名大纲');
      } else if (mainOutline) {
        updateStep('outline', 'success', '已导入');
      } else {
        updateStep('outline', 'error', '导入失败');
      }

      // 2. 细纲步骤 - 细纲是可选的，未找到时不显示错误
      if (!enableOutline) {
        updateStep('detailedOutline', 'skipped', '未配置');
      } else if (!foundFiles?.detailedOutline) {
        updateStep('detailedOutline', 'skipped', '未找到同名细纲');
      } else if (detailedOutline) {
        updateStep('detailedOutline', 'success', '已导入');
      } else {
        updateStep('detailedOutline', 'error', '导入失败');
      }

      // 3. 章纲步骤 - 章纲是必需的
      if (!foundFiles?.chapterOutline) {
        updateStep('chapterOutline', 'error', '未找到同名章纲');
      } else if (currentChapterOutline) {
        updateStep('chapterOutline', 'success', '已导入');
      } else {
        updateStep('chapterOutline', 'error', '未找到当前章');
      }

      // 4. 前N章内容步骤
      const configuredPrevChapters = customSettings?.continueReadPreviousChapters ?? settings.continueReadPreviousChapters;
      if (!configuredPrevChapters || configuredPrevChapters === 0) {
        updateStep('previousChapters', 'skipped', '未配置');
      } else if (previousChapters.length > 0) {
        updateStep('previousChapters', 'success', `已导入${previousChapters.length}章`);
      } else {
        updateStep('previousChapters', 'error', '导入失败（无可读取章节）');
      }

      // 5. 前N章章纲步骤
      const configuredPrevOutlines = customSettings?.continueReadPreviousChapterOutlines ?? settings.continueReadPreviousChapterOutlines;
      if (!configuredPrevOutlines || configuredPrevOutlines === 0) {
        updateStep('previousChapterOutlines', 'skipped', '未配置');
      } else if (!foundFiles?.chapterOutline) {
        updateStep('previousChapterOutlines', 'error', '无同名章纲');
      } else if (previousChapterOutlines.length > 0) {
        updateStep('previousChapterOutlines', 'success', `已导入${previousChapterOutlines.length}章`);
      } else {
        updateStep('previousChapterOutlines', 'error', '导入失败（无可读取章纲）');
      }

      // 6. 后N章章纲步骤
      const configuredNextOutlines = customSettings?.continueReadNextChapterOutlines ?? settings.continueReadNextChapterOutlines;
      if (!configuredNextOutlines || configuredNextOutlines === 0) {
        updateStep('nextChapterOutlines', 'skipped', '未配置');
      } else if (!foundFiles?.chapterOutline) {
        updateStep('nextChapterOutlines', 'error', '无同名章纲');
      } else if (nextChapterOutlines.length > 0) {
        updateStep('nextChapterOutlines', 'success', `已导入${nextChapterOutlines.length}章`);
      } else {
        updateStep('nextChapterOutlines', 'error', '导入失败（无可读取章纲）');
      }

      // 7. 前N章摘要步骤
      const configuredPrevSummaries = customSettings?.continueReadPreviousSummaries ?? settings.continueReadPreviousSummaries;
      if (!configuredPrevSummaries || configuredPrevSummaries === 0) {
        updateStep('previousSummaries', 'skipped', '未配置');
      } else if (!foundFiles?.summary) {
        updateStep('previousSummaries', 'error', '无同名摘要');
      } else if (previousSummaries.length > 0) {
        updateStep('previousSummaries', 'success', `已导入${previousSummaries.length}段`);
      } else {
        updateStep('previousSummaries', 'error', '导入失败');
      }

      // 8. 仿写库步骤
      const enableImitation = customSettings?.enableImitationReading ?? settings.enableImitationReading;
      if (!enableImitation) {
        updateStep('imitationContent', 'skipped', '未配置');
      } else if (imitationContent) {
        const count = customSettings?.selectedImitationFileIds?.length || 0;
        updateStep('imitationContent', 'success', `已导入${count}个文件`);
      } else {
        updateStep('imitationContent', 'error', '导入失败（无选中文件）');
      }

      // 9. 素材库步骤
      const enableMaterial = customSettings?.enableMaterialReading ?? settings.enableMaterialReading;
      if (!enableMaterial) {
        updateStep('materialContent', 'skipped', '未配置');
      } else if (materialContent) {
        const count = customSettings?.selectedMaterialFileIds?.length || 0;
        updateStep('materialContent', 'success', `已导入${count}个文件`);
      } else {
        updateStep('materialContent', 'error', '导入失败（无选中文件）');
      }

      // 准备上下文
      const contexts = prepareContexts(
        currentChapterOutline,
        previousChapters,
        previousChapterOutlines,
        nextChapterOutlines,
        previousSummaries,
        detailedOutline,
        mainOutline,
        layeredSummaries,
        imitationContent,
        materialContent
      );

      // Token预算管理和自动裁剪
      const maxTokens = customSettings?.maxContextTokens || settings.maxContextTokens;
      const { trimmedContexts, removedTypes, finalTokens } = autoTrimContexts(contexts, maxTokens);

      // 提示用户哪些上下文被裁剪了
      if (removedTypes.length > 0) {
        toast.info(`为控制Token数量，已自动移除：${removedTypes.join('、')}`);
      }

      setProgress(prev => ({
        ...prev,
        status: 'generating',
        currentTokens: finalTokens,
        maxTokens
      }));

      // 构建最终prompt
      const contextPrompt = trimmedContexts
        .sort((a, b) => a.priority - b.priority)
        .map(ctx => ctx.content)
        .join('\n\n---\n\n');

      const targetWords = customSettings?.continueWordCount || settings.continueWordCount;
      const wordMargin = customSettings?.continueWordMargin || settings.continueWordMargin;

      let fullPrompt = `请根据以下上下文继续创作小说内容。

${contextPrompt}

要求：
1. 字数：${targetWords}字（±${wordMargin}字）
2. 风格连贯，情节自然
3. 符合章纲要求
4. 保持人物性格一致

请直接输出小说内容，不要添加任何说明或注释。`;

      // 集成自定义提示词
      if (customSettings?.customPrompt && customSettings.customPrompt.trim()) {
        fullPrompt += `\n\n用户额外要求：\n${customSettings.customPrompt}`;
      }

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'xiaoshuochuangzuo',
        systemPrompt: getSystemPrompt('xiaoshuochuangzuo'),
        userPrompt: fullPrompt,
        contexts: trimmedContexts.map(ctx => ({
          type: ctx.type,
          content: ctx.content
        })),
        requestBody: {
          prompt: fullPrompt,
          targetWords,
          wordMargin
        }
      });

      // 调用AI生成
      const { data, error } = await supabase.functions.invoke('xiaoshuochuangzuo_ai', {
        body: {
          prompt: fullPrompt,
          targetWords,
          wordMargin
        }
      });

      if (error) throw error;

      const content = data?.content || data?.text || '';
      setGeneratedContent(content);
      
      // 添加到对话历史
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: `续写${targetWords}字`,
        timestamp: new Date()
      };
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: content,
        timestamp: new Date()
      };
      setConversationHistory([userMessage, assistantMessage]);
      
      setProgress(prev => ({
        ...prev,
        status: 'success',
        currentTokens: finalTokens,
        maxTokens
      }));

      toast.success('续写完成');
      return content;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '续写失败';
      setProgress(prev => ({
        ...prev,
        status: 'error',
        currentTokens: 0,
        maxTokens: 0,
        error: errorMessage
      }));
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * 更新配置
   */
  const updateSettings = (newSettings: Partial<GenerationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  /**
   * 继续对话
   */
  const continueConversation = async (message: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);

    setIsGenerating(true);
    try {
      logAiCall({
        aiFunction: 'xiaoshuochuangzuo',
        systemPrompt: getSystemPrompt('xiaoshuochuangzuo'),
        userPrompt: message,
        contexts: conversationHistory.map(m => ({
          type: `对话-${m.role}`,
          content: m.content
        })),
        requestBody: {
          prompt: message,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      const { data, error } = await supabase.functions.invoke('xiaoshuochuangzuo_ai', {
        body: {
          prompt: message,
          conversationHistory: conversationHistory.map(m => ({
            role: m.role,
            content: m.content
          }))
        }
      });

      if (error) throw error;

      const content = data?.content || '';
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: content,
        timestamp: new Date()
      };
      setConversationHistory(prev => [...prev, assistantMessage]);
      setGeneratedContent(content);
      toast.success('回复生成成功');
    } catch (error: any) {
      toast.error(error.message || '继续对话失败');
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * 重置状态
   */
  const reset = () => {
    setIsGenerating(false);
    setProgress({
      status: 'idle',
      currentTokens: 0,
      maxTokens: 0
    });
    setGeneratedContent('');
    setConversationHistory([]);
    setIsMinimized(false);
    setIsMaximized(false);
  };

  /**
   * 最小化对话框
   */
  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  /**
   * 恢复对话框
   */
  const restoreDialog = () => {
    setIsMinimized(false);
  };

  /**
   * 切换最大化状态
   */
  const toggleMaximize = () => {
    setIsMaximized(prev => !prev);
  };

  return {
    isGenerating,
    progress,
    generatedContent,
    settings,
    continueWriting,
    updateSettings,
    reset,
    conversationHistory,
    continueConversation,
    isMinimized,
    isMaximized,
    minimizeDialog,
    restoreDialog,
    toggleMaximize,
    abortGeneration: () => {
      shouldAbortRef.current = true;
      setIsGenerating(false);
      toast.info('已终止续写生成');
    },
  };
}
