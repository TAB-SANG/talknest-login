/**
 * AI调用调试日志工具
 * 用于记录所有AI调用的完整提示词内容
 */

export interface AiCallLogParams {
  aiFunction: string;
  systemPrompt?: string;
  contexts?: any[];
  userPrompt: string;
  requestBody?: any;
}

/**
 * 触发AI调用调试日志事件
 * @param params - 日志参数
 */
export function logAiCall(params: AiCallLogParams): void {
  // 构建完整提示词内容
  let fullContent = '';
  
  if (params.systemPrompt) {
    fullContent += '=== 系统提示词 ===\n' + params.systemPrompt + '\n\n';
  }
  
  if (params.contexts && params.contexts.length > 0) {
    fullContent += '=== 上下文信息 ===\n';
    params.contexts.forEach((ctx: any) => {
      const contextType = ctx.type || ctx.label || '信息';
      const contextContent = ctx.content || JSON.stringify(ctx);
      fullContent += `\n【${contextType}】\n${contextContent}\n`;
    });
    fullContent += '\n';
  }
  
  if (params.userPrompt) {
    fullContent += '=== 用户输入 ===\n' + params.userPrompt;
  }
  
  // 触发调试日志事件
  window.dispatchEvent(new CustomEvent('api-debug-log', {
    detail: {
      type: 'request',
      url: `/functions/v1/${params.aiFunction}_ai`,
      data: params.requestBody || {},
      formattedPrompt: {
        systemMessage: params.systemPrompt || '',
        contextSections: (params.contexts || []).map((ctx, idx) => ({
          label: ctx.type || ctx.label || `上下文${idx + 1}`,
          content: ctx.content || JSON.stringify(ctx),
          priority: idx + 1
        })),
        userMessage: params.userPrompt
      },
      fullContent
    }
  }));
}
