
/**
 * DeepSeek Token计算工具
 * 基于DeepSeek的tokenizer规则进行估算
 */

// DeepSeek API价格（每1000 tokens）
export const DEEPSEEK_PRICING = {
  input: 0.0014,  // $0.0014 per 1K input tokens
  output: 0.0028, // $0.0028 per 1K output tokens
  cached: 0.0001  // $0.0001 per 1K cached tokens
};

/**
 * 估算中文文本的token数量
 * DeepSeek对中文的token化比较复杂，这里使用经验公式
 */
function estimateChineseTokens(text: string): number {
  // 中文字符数
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  // 英文单词数（简单分割）
  const englishWords = text.replace(/[\u4e00-\u9fa5]/g, ' ').split(/\s+/).filter(word => word.length > 0).length;
  // 标点符号和特殊字符
  const punctuation = (text.match(/[^\u4e00-\u9fa5\w\s]/g) || []).length;
  
  // 经验公式：
  // - 中文字符：平均1.3个token per字符
  // - 英文单词：平均1.3个token per单词  
  // - 标点符号：1个token per符号
  return Math.ceil(chineseChars * 1.3 + englishWords * 1.3 + punctuation);
}

/**
 * 估算英文文本的token数量
 */
function estimateEnglishTokens(text: string): number {
  // 简单的英文token估算：平均4个字符 = 1个token
  return Math.ceil(text.length / 4);
}

/**
 * 智能估算文本的token数量
 */
export function estimateTokenCount(text: string): number {
  if (!text) return 0;
  
  // 检测文本主要语言
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const totalChars = text.length;
  const chineseRatio = chineseChars / totalChars;
  
  // 如果中文字符占比超过30%，使用中文估算
  if (chineseRatio > 0.3) {
    return estimateChineseTokens(text);
  } else {
    return estimateEnglishTokens(text);
  }
}

/**
 * 计算API调用的总token消耗
 */
export function calculateAPITokens(input: string, output: string, systemPrompt?: string): {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCost: number;
} {
  const inputTokens = estimateTokenCount(input) + (systemPrompt ? estimateTokenCount(systemPrompt) : 0);
  const outputTokens = estimateTokenCount(output);
  const totalTokens = inputTokens + outputTokens;
  
  // 计算预估费用（美元）
  const estimatedCost = (inputTokens / 1000) * DEEPSEEK_PRICING.input + 
                       (outputTokens / 1000) * DEEPSEEK_PRICING.output;
  
  return {
    inputTokens,
    outputTokens,
    totalTokens,
    estimatedCost
  };
}

/**
 * 检查用户是否接近token限制
 */
export function checkTokenLimit(currentTokens: number, limit: number, warningThreshold: number = 0.8): {
  isWarning: boolean;
  isLimit: boolean;
  percentage: number;
  remainingTokens: number;
} {
  const percentage = currentTokens / limit;
  
  return {
    isWarning: percentage >= warningThreshold,
    isLimit: percentage >= 1,
    percentage: Math.min(percentage, 1),
    remainingTokens: Math.max(0, limit - currentTokens)
  };
}

/**
 * 格式化token数量显示
 */
export function formatTokenCount(tokens: number): string {
  if (tokens < 1000) {
    return `${tokens} tokens`;
  } else if (tokens < 1000000) {
    return `${(tokens / 1000).toFixed(1)}K tokens`;
  } else {
    return `${(tokens / 1000000).toFixed(1)}M tokens`;
  }
}

/**
 * 估算提示词的token消耗（用于预估）
 */
export function estimatePromptTokens(prompt: string, context: string = '', lastChapter: string = ''): number {
  let totalInput = prompt;
  
  if (context) {
    totalInput += `\n\n上下文：${context}`;
  }
  
  if (lastChapter) {
    // 只取最后2000字符，避免过长
    const truncatedChapter = lastChapter.slice(-2000);
    totalInput += `\n\n最新章节：${truncatedChapter}`;
  }
  
  return estimateTokenCount(totalInput);
}
