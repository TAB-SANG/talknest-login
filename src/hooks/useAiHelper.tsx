
import { useState } from 'react';
import { useSoftwareGuide } from './useSoftwareGuide';
import { useApiMessages } from './useApiMessages';
import { ChatMode } from './useChatMode';

/**
 * AI助手Hook - 专门处理软件帮助相关的AI对话
 */
export function useAiHelper() {
  const { 
    generateHelpContext, 
    detectHelpNeeded, 
    getFeatureSuggestions,
    currentPath
  } = useSoftwareGuide();
  
  const { sendMessageToAI } = useApiMessages();
  const [isProcessingHelp, setIsProcessingHelp] = useState(false);

  /**
   * 发送帮助请求到AI
   */
  const sendHelpRequest = async (userQuery: string, mode: ChatMode = 'chat') => {
    setIsProcessingHelp(true);
    
    try {
      // 生成包含软件操作指南的上下文
      const helpContext = generateHelpContext(userQuery);
      
      // 构建专门的帮助提示词
      const helpPrompt = `用户正在使用小说创作软件，当前页面：${currentPath}

软件功能和操作指南：
${helpContext}

用户问题：${userQuery}

请基于以上软件操作指南，为用户提供具体、实用的帮助。要求：
1. 直接回答用户的问题
2. 提供具体的操作步骤
3. 如果涉及多个功能，按优先级排序说明
4. 提醒用户注意事项和常见问题
5. 如果用户的问题不清楚，主动询问具体需求

请用友好、专业的语气回答，像一个熟悉软件的技术支持专家。`;

      // 发送到AI并获取回复
      const response = await sendMessageToAI(helpPrompt, mode);
      
      return response;
    } finally {
      setIsProcessingHelp(false);
    }
  };

  /**
   * 智能检测并增强用户消息
   */
  const enhanceUserMessage = (userMessage: string): string => {
    const needsHelp = detectHelpNeeded(userMessage);
    
    if (needsHelp) {
      const context = generateHelpContext(userMessage);
      const suggestions = getFeatureSuggestions(userMessage);
      
      let enhancedMessage = userMessage;
      
      if (context) {
        enhancedMessage += `\n\n[系统提示：用户当前在${currentPath}页面，需要软件使用帮助]`;
      }
      
      if (suggestions.length > 0) {
        enhancedMessage += `\n\n相关功能建议：\n${suggestions.join('\n')}`;
      }
      
      return enhancedMessage;
    }
    
    return userMessage;
  };

  /**
   * 获取智能回复建议
   */
  const getSmartSuggestions = (userMessage: string): string[] => {
    const suggestions: string[] = [];
    const lowerMessage = userMessage.toLowerCase();
    
    // 基于用户消息内容提供建议
    if (lowerMessage.includes('写作') || lowerMessage.includes('创作')) {
      suggestions.push('如何开始AI写作？');
      suggestions.push('如何提高AI写作质量？');
      suggestions.push('写作模式和聊天模式的区别是什么？');
    }
    
    if (lowerMessage.includes('设置') || lowerMessage.includes('配置')) {
      suggestions.push('如何配置AI提示词？');
      suggestions.push('如何设置上下文环境？');
      suggestions.push('如何使用调试提示词功能？');
    }
    
    if (lowerMessage.includes('标签') || lowerMessage.includes('维度')) {
      suggestions.push('如何生成标签维度？');
      suggestions.push('标签维度的格式要求是什么？');
      suggestions.push('如何将标签导入到设置中？');
    }
    
    if (lowerMessage.includes('大纲') || lowerMessage.includes('规则')) {
      suggestions.push('如何创建大纲规则？');
      suggestions.push('如何生成小说大纲？');
      suggestions.push('大纲生成失败怎么办？');
    }
    
    if (lowerMessage.includes('云端') || lowerMessage.includes('同步')) {
      suggestions.push('如何上传文件到云端？');
      suggestions.push('如何从云端下载文件？');
      suggestions.push('同步失败怎么解决？');
    }
    
    if (lowerMessage.includes('润色') || lowerMessage.includes('优化')) {
      suggestions.push('如何使用润色AI？');
      suggestions.push('有哪些润色类型可选？');
      suggestions.push('如何自定义润色要求？');
    }
    
    return suggestions;
  };

  return {
    isProcessingHelp,
    sendHelpRequest,
    enhanceUserMessage,
    getSmartSuggestions,
    detectHelpNeeded
  };
}
