
import { useState } from 'react';
import { useSoftwareGuide } from './useSoftwareGuide';
import { useApiMessages } from './useApiMessages';
import { ChatMode } from './useChatMode';

/**
 * AI助手Hook - 专门处理软件帮助相关的AI对话
 * 基于实际软件功能的准确指导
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
      // 生成包含真实软件功能的上下文
      const helpContext = generateHelpContext(userQuery);
      
      // 构建专门的帮助提示词
      const helpPrompt = `你是这个小说创作软件的专业使用助手。当前用户在：${currentPath}

软件真实功能说明：
${helpContext}

重要提醒：
1. 只回答关于这个软件实际存在的功能
2. 不要提及任何不存在的功能或页面
3. 基于实际代码功能提供准确指导
4. 如果用户问及不存在的功能，明确告知并推荐相关的实际功能

用户问题：${userQuery}

请基于软件的实际功能，为用户提供准确、实用的帮助。要求：
1. 直接回答用户的问题
2. 提供具体的操作步骤
3. 只介绍真实存在的功能
4. 如果功能不存在，建议相近的替代方案
5. 提醒用户注意事项和常见问题

请用友好、专业的语气回答。`;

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
   * 获取智能回复建议（基于真实功能）
   */
  const getSmartSuggestions = (userMessage: string): string[] => {
    const suggestions: string[] = [];
    const lowerMessage = userMessage.toLowerCase();
    
    // 基于实际功能提供建议
    if (lowerMessage.includes('标签') || lowerMessage.includes('维度') || lowerMessage.includes('知识库')) {
      suggestions.push('如何在知识库生成标签维度？');
      suggestions.push('如何编辑标签内容？');
      suggestions.push('标签维度如何影响AI写作？');
    }
    
    if (lowerMessage.includes('写作') || lowerMessage.includes('创作') || lowerMessage.includes('小说')) {
      suggestions.push('如何开始AI写作？');
      suggestions.push('写作模式需要先选择小说吗？');
      suggestions.push('如何指定AI写作字数？');
    }
    
    if (lowerMessage.includes('设置') || lowerMessage.includes('配置') || lowerMessage.includes('提示词')) {
      suggestions.push('如何配置四种AI提示词？');
      suggestions.push('如何设置上下文环境？');
      suggestions.push('如何使用调试提示词功能？');
    }
    
    if (lowerMessage.includes('大纲') || lowerMessage.includes('规则')) {
      suggestions.push('如何创建大纲规则？');
      suggestions.push('如何生成小说大纲？');
      suggestions.push('大纲生成质量差怎么办？');
    }
    
    if (lowerMessage.includes('云端') || lowerMessage.includes('同步') || lowerMessage.includes('文件')) {
      suggestions.push('如何上传文件到云端？');
      suggestions.push('如何管理云端文件？');
      suggestions.push('支持哪些文件格式？');
    }
    
    if (lowerMessage.includes('润色') || lowerMessage.includes('优化')) {
      suggestions.push('如何使用润色AI？');
      suggestions.push('有哪些润色类型？');
      suggestions.push('如何提供具体润色要求？');
    }
    
    if (lowerMessage.includes('帮助') || lowerMessage.includes('使用') || lowerMessage.includes('怎么')) {
      suggestions.push('如何切换到帮助模式？');
      suggestions.push('各个功能模块的作用是什么？');
      suggestions.push('如何获取页面相关的操作指导？');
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
