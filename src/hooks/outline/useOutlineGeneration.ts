
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/contexts/SettingsContext';
import { useTokenCount } from '@/hooks/useTokenCount';
import { logAiCall } from '@/utils/aiDebugLogger';
import { getSystemPrompt } from '@/constants/aiSystemPrompts';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// 计算批次数：每批次最多8000字
const calculateBatchCount = (totalWords: number): number => {
  if (totalWords <= 8000) return 1;
  return Math.ceil(totalWords / 8000);
};

// 计算每批次字数
const calculateWordsPerBatch = (totalWords: number, batchCount: number): number => {
  return Math.ceil(totalWords / batchCount);
};

// 提取批次摘要用于后续批次
const extractBatchSummary = (content: string, batchNum: number): string => {
  const trimmed = content.trim();
  if (trimmed.length <= 800) return trimmed;
  
  // 提取最后800字作为摘要
  return `【第${batchNum}批次核心内容摘要】\n...${trimmed.slice(-800)}`;
};

export const useOutlineGeneration = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { isLimitExceeded, checkLimit, totalTokens, tokenLimit } = useTokenCount();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [generatedOutline, setGeneratedOutline] = useState('');
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  
  // 批次生成状态
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(1);
  
  // AbortController用于取消请求
  const abortControllerRef = useRef<AbortController | null>(null);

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
    setConversationHistory([]);
    setIsMinimized(false);
    setCurrentBatch(0);
    setTotalBatches(1);
  };

  // 调用API生成单批次内容
  const callOutlineAPI = async (prompt: string, authToken: string | null): Promise<string> => {
    const projectId = 'fsbrmyqvzfbndwtkiugd';
    const apiUrl = `https://${projectId}.supabase.co/functions/v1/dagang_ai`;
    
    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    if (authToken) {
      headers.append('Authorization', `Bearer ${authToken}`);
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        customPrompt: prompt,
        userId: user?.id,
        outlinePrompt: settings?.outlinePrompt,
        outlineContext: settings?.outlineContext,
        systemPrompt: settings?.systemPrompts?.outline,
      }),
      signal: abortControllerRef.current?.signal
    });

    if (!response.ok) {
      let errorText;
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = '无法获取错误详情';
      }
      
      let errorMessage = '生成大纲失败';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.error || errorMessage;
      } catch (e) {
        errorMessage = errorText || errorMessage;
      }
      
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
    return data.content || '';
  };

  // 生成大纲（支持批次生成）
  const generateOutline = async (customPrompt: string = '', contexts: any[] = [], wordCount: number = 5000) => {
    // 添加用户消息到对话历史
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: customPrompt,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);
    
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

    if (checkLimit(1000)) {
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
    console.log('目标字数:', wordCount);

    // 创建新的AbortController
    abortControllerRef.current = new AbortController();
    
    setIsGenerating(true);
    
    try {
      // 构建上下文内容
      let contextContent = '';
      if (contexts && contexts.length > 0) {
        contextContent = contexts.map(ctx => 
          `### ${ctx.name} (${ctx.type})\n${ctx.content || ''}\n`
        ).join('\n');
      }

      console.log("调用大纲AI函数");
      console.log("请求负载:", {
        customPromptLength: customPrompt.length,
        userId: user?.id || "未登录",
        contextsCount: contexts?.length || 0,
        wordCount
      });

      // 记录AI调用日志
      const systemPrompt = settings?.systemPrompts?.outline || getSystemPrompt('dagang');
      const logContexts = [
        { type: '大纲提示词', content: settings?.outlinePrompt || '' },
        { type: '大纲上下文', content: settings?.outlineContext || '' },
        ...contexts.map((ctx: any) => ({
          type: ctx.type || ctx.name || '上下文',
          content: ctx.content || ''
        }))
      ];
      
      logAiCall({
        aiFunction: 'dagang',
        systemPrompt,
        contexts: logContexts,
        userPrompt: customPrompt,
        requestBody: {
          prompt: customPrompt,
          contexts: contextContent,
          userId: user?.id,
          wordCount
        }
      });

      // 获取认证令牌
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
          console.log("成功从localStorage获取认证令牌");
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }

      // 计算批次
      const batchCount = calculateBatchCount(wordCount);
      const wordsPerBatch = calculateWordsPerBatch(wordCount, batchCount);
      
      setTotalBatches(batchCount);
      console.log(`批次模式: ${batchCount}批次, 每批${wordsPerBatch}字`);

      let fullContent = '';
      
      if (batchCount === 1) {
        // 单次生成模式
        const singlePrompt = `${customPrompt}

${contextContent ? `【参考资料】\n${contextContent}\n` : ''}
【生成要求】
请生成约${wordCount}字的详细大纲。`;

        const content = await callOutlineAPI(singlePrompt, authToken);
        fullContent = content;
        
      } else {
        // 批次生成模式
        for (let batch = 1; batch <= batchCount; batch++) {
          setCurrentBatch(batch);
          
          // 检查是否被终止
          if (abortControllerRef.current?.signal.aborted) {
            console.log('大纲生成已被用户终止');
            return;
          }

          let batchPrompt: string;
          
          if (batch === 1) {
            // 第一批次：包含完整上下文
            batchPrompt = `## 大纲生成任务

### 整体规划
- 大纲总字数目标: ${wordCount.toLocaleString()}字
- 分批次数量: ${batchCount}批
- 当前批次: 第${batch}批（共${batchCount}批）
- 本批字数要求: 约${wordsPerBatch}字

### 用户需求
${customPrompt}

${contextContent ? `### 参考资料\n${contextContent}\n` : ''}

### 生成要求
这是第一批次，请生成大纲的开头部分（约${wordsPerBatch}字），需要包含：
1. 故事整体设定和世界观框架
2. 主要角色介绍和关系网络
3. 核心冲突和主线剧情起点
4. 为后续内容做好铺垫

注意：这只是大纲的开始部分，后续还有${batchCount - 1}个批次，请合理分配内容节奏。`;

          } else {
            // 后续批次：提供前批次摘要
            const previousSummary = extractBatchSummary(fullContent, batch - 1);
            const isLastBatch = batch === batchCount;
            
            batchPrompt = `## 大纲生成任务 - 第${batch}批（共${batchCount}批）

### 整体进度
- 已完成: ${batch - 1}/${batchCount}批
- 当前: 第${batch}批
- 本批字数要求: 约${wordsPerBatch}字

### 前批次内容摘要
${previousSummary}

### 生成要求
请继续生成大纲的第${batch}部分（约${wordsPerBatch}字），需要：
1. 承接上一批次的内容，保持连贯性
2. 继续发展情节和角色关系
3. 保持整体节奏和风格统一
${isLastBatch ? `4. 这是最后一批，请完成大纲的结尾部分，包括高潮和结局` : `4. 为后续批次做好铺垫`}

请直接继续写大纲内容，不要重复已生成的内容。`;
          }

          console.log(`开始生成第${batch}批次...`);
          toast.info(`正在生成大纲 (${batch}/${batchCount})...`);
          
          const batchContent = await callOutlineAPI(batchPrompt, authToken);
          
          if (batchContent) {
            fullContent += (batch > 1 ? '\n\n' : '') + batchContent;
            console.log(`第${batch}批次生成完成，内容长度: ${batchContent.length}`);
          }
        }
      }
      
      if (fullContent) {
        // 添加AI回复到对话历史
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: fullContent,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        
        console.log('大纲生成成功，总内容长度:', fullContent.length);
        toast.success(`大纲生成成功${batchCount > 1 ? ` (共${batchCount}批次)` : ''}`);
        triggerAIComplete();
      } else {
        toast.warning('大纲生成完成，但内容为空');
      }
    } catch (error) {
      // 忽略取消请求的错误
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('大纲生成已被用户终止');
        return;
      }
      
      console.error('生成大纲失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`生成大纲失败: ${errorMessage}`);
      
      if (errorMessage.includes('DeepSeek API') || errorMessage.includes('not configured')) {
        toast.error('DeepSeek API密钥未设置或无效，请检查Supabase Edge Function配置', {
          duration: 6000
        });
      }
    } finally {
      setIsGenerating(false);
      setCurrentBatch(0);
      abortControllerRef.current = null;
    }
  };

  // 继续对话
  const continueConversation = async (message: string, history: Message[]) => {
    if (!message.trim()) {
      toast.warning('请输入消息内容');
      return;
    }

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    setConversationHistory(prev => [...prev, userMessage]);

    if (isLimitExceeded || checkLimit(1000)) {
      toast.error('您的Token配额不足，无法继续对话');
      return;
    }

    // 创建新的AbortController
    abortControllerRef.current = new AbortController();
    
    setIsGenerating(true);
    
    try {
      const projectId = 'fsbrmyqvzfbndwtkiugd';
      const apiUrl = `https://${projectId}.supabase.co/functions/v1/dagang_ai`;
      
      let authToken = null;
      try {
        const tokenStr = localStorage.getItem('sb-fsbrmyqvzfbndwtkiugd-auth-token');
        if (tokenStr) {
          const tokenData = JSON.parse(tokenStr);
          authToken = tokenData.access_token;
        }
      } catch (tokenError) {
        console.error("获取认证令牌失败:", tokenError);
      }

      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      if (authToken) {
        headers.append('Authorization', `Bearer ${authToken}`);
      }

      // 记录AI调用日志
      logAiCall({
        aiFunction: 'dagang',
        userPrompt: message,
        contexts: [...history, userMessage].map(msg => ({
          type: `对话-${msg.role}`,
          content: msg.content
        })),
        requestBody: {
          prompt: message,
          conversationHistory: [...history, userMessage].map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          userId: user?.id
        }
      });

      // 发送请求，包含对话历史
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt: message,
          conversationHistory: [...history, userMessage].map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          userId: user?.id,
        }),
        signal: abortControllerRef.current?.signal
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = '继续对话失败';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const content = data.content || '';
      
      if (content) {
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: content,
          timestamp: new Date()
        };
        setConversationHistory(prev => [...prev, assistantMessage]);
        
        toast.success('回复生成成功');
        triggerAIComplete();
      } else {
        toast.warning('生成完成，但内容为空');
      }
    } catch (error) {
      // 忽略取消请求的错误
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('对话已被用户终止');
        return;
      }
      
      console.error('继续对话失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      toast.error(`继续对话失败: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // 关闭对话框
  const closeGenerateDialog = () => {
    setIsGenerateDialogOpen(false);
    setGeneratedOutline('');
    setConversationHistory([]);
    setIsMinimized(false);
    setCurrentBatch(0);
    setTotalBatches(1);
  };

  const minimizeDialog = () => {
    setIsMinimized(true);
  };

  const restoreDialog = () => {
    setIsMinimized(false);
  };

  // 终止生成
  const abortGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
      setCurrentBatch(0);
      toast.info('已终止大纲生成');
    }
  };

  return {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    conversationHistory,
    isMinimized,
    currentBatch,
    totalBatches,
    openGenerateDialog,
    generateOutline,
    continueConversation,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
  };
};
