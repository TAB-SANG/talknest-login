import { FormattedPrompt, ContextLabel, DebugInfo } from '@/types/settings';

/**
 * 格式化完整的提示词
 */
export function formatPrompt(
  aiFunction: string,
  systemPrompt: string,
  contextData: Record<string, string>,
  userPrompt: string
): FormattedPrompt {
  // 将contextData转换为标准格式
  const contextSections = Object.entries(contextData)
    .filter(([_, content]) => content && content.trim() !== '')
    .map(([label, content], index) => ({
      label: label as ContextLabel,
      content,
      priority: index + 1
    }));

  return {
    systemMessage: systemPrompt,
    contextSections,
    userMessage: userPrompt
  };
}

/**
 * 提示词格式化工具类
 */
export class PromptFormatter {
  /**
   * 格式化完整的提示词
   */
  static formatPrompt(
    systemPrompt: string,
    contexts: Array<{ label: ContextLabel; content: string; priority?: number }>,
    userPrompt: string,
    aiFunction: string
  ): FormattedPrompt {
    // 确保用户提示词具有最高优先级
    const sortedContexts = contexts
      .filter(ctx => ctx.content.trim() !== '')
      .map(ctx => ({ ...ctx, priority: ctx.priority || 1 }))
      .sort((a, b) => b.priority - a.priority);

    return {
      systemMessage: systemPrompt,
      contextSections: sortedContexts,
      userMessage: userPrompt
    };
  }

  /**
   * 将格式化的提示词转换为DeepSeek API消息格式
   */
  static toApiMessages(formattedPrompt: FormattedPrompt): Array<{ role: string; content: string }> {
    const messages: Array<{ role: string; content: string }> = [];

    // 系统消息
    if (formattedPrompt.systemMessage.trim()) {
      messages.push({
        role: 'system',
        content: formattedPrompt.systemMessage
      });
    }

    // 构建用户消息内容
    let userContent = '';

    // 添加上下文部分
    if (formattedPrompt.contextSections.length > 0) {
      userContent += '=== 上下文环境 ===\n\n';
      
      formattedPrompt.contextSections.forEach(section => {
        userContent += `【${section.label}】:\n${section.content}\n\n`;
      });
    }

    // 添加用户要求（最高优先级）
    if (formattedPrompt.userMessage.trim()) {
      userContent += '=== 用户要求 ===\n';
      userContent += formattedPrompt.userMessage;
    }

    if (userContent.trim()) {
      messages.push({
        role: 'user',
        content: userContent
      });
    }

    return messages;
  }

  /**
   * 估算token数量（简单估算）
   */
  static estimateTokens(formattedPrompt: FormattedPrompt): number {
    const totalText = formattedPrompt.systemMessage + 
      formattedPrompt.contextSections.map(s => s.content).join('') + 
      formattedPrompt.userMessage;
    
    // 中文字符大约1.5个token，英文单词大约1个token
    const chineseChars = (totalText.match(/[\u4e00-\u9fff]/g) || []).length;
    const englishWords = (totalText.match(/[a-zA-Z]+/g) || []).length;
    const otherChars = totalText.length - chineseChars - englishWords;
    
    return Math.ceil(chineseChars * 1.5 + englishWords + otherChars * 0.5);
  }

  /**
   * 创建调试信息
   */
  static createDebugInfo(
    formattedPrompt: FormattedPrompt,
    aiFunction: string
  ): DebugInfo {
    return {
      formattedPrompt,
      tokenEstimate: this.estimateTokens(formattedPrompt),
      timestamp: new Date().toISOString(),
      aiFunction
    };
  }

  /**
   * 将调试信息导出为JSON
   */
  static exportDebugInfo(debugInfo: DebugInfo): string {
    return JSON.stringify(debugInfo, null, 2);
  }

  /**
   * 将格式化提示词转换为可读的调试文本
   */
  static toDebugText(formattedPrompt: FormattedPrompt): string {
    let debugText = '';

    // 系统消息部分
    if (formattedPrompt.systemMessage.trim()) {
      debugText += '🤖 系统消息 (System Message)\n';
      debugText += '='.repeat(50) + '\n';
      debugText += formattedPrompt.systemMessage + '\n\n';
    }

    // 上下文部分
    if (formattedPrompt.contextSections.length > 0) {
      debugText += '📚 上下文环境 (Context Sections)\n';
      debugText += '='.repeat(50) + '\n';
      
      formattedPrompt.contextSections.forEach((section, index) => {
        debugText += `${index + 1}. 【${section.label}】 (优先级: ${section.priority})\n`;
        debugText += '-'.repeat(30) + '\n';
        debugText += section.content + '\n\n';
      });
    }

    // 用户消息部分
    if (formattedPrompt.userMessage.trim()) {
      debugText += '👤 用户要求 (User Message) - ⭐ 最高优先级\n';
      debugText += '='.repeat(50) + '\n';
      debugText += formattedPrompt.userMessage + '\n\n';
    }

    return debugText;
  }

  /**
   * 验证提示词格式
   */
  static validatePrompt(formattedPrompt: FormattedPrompt): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!formattedPrompt.systemMessage.trim() && !formattedPrompt.userMessage.trim()) {
      errors.push('系统消息和用户消息不能同时为空');
    }

    if (formattedPrompt.contextSections.some(s => !s.label || !s.content.trim())) {
      errors.push('上下文部分包含空标签或空内容');
    }

    const tokenCount = this.estimateTokens(formattedPrompt);
    if (tokenCount > 8000) {
      errors.push(`Token数量过多 (${tokenCount})，可能会超出API限制`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}