/**
 * Token估算工具
 * 
 * 用于估算文本的token数量，以便进行上下文预算管理
 * 
 * 基本规则（根据DeepSeek和通用tokenizer经验）：
 * - 中文：约1.5-2个字符 = 1 token
 * - 英文：约4个字符 = 1 token
 * - 为了安全起见，我们使用保守估算
 */

import { ContextType } from '@/types/generation';

/**
 * 估算文本的token数量
 * @param text 需要估算的文本
 * @returns 估算的token数
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;

  // 分离中文和非中文字符
  const chineseChars = text.match(/[\u4e00-\u9fa5]/g) || [];
  const nonChineseChars = text.replace(/[\u4e00-\u9fa5]/g, '');

  // 中文：1.3个字符 ≈ 1 token（保守估算）
  const chineseTokens = Math.ceil(chineseChars.length / 1.3);

  // 非中文（含英文、数字、标点）：4个字符 ≈ 1 token
  const nonChineseTokens = Math.ceil(nonChineseChars.length / 4);

  return chineseTokens + nonChineseTokens;
}

/**
 * 估算多段文本的总token数
 * @param texts 文本数组
 * @returns 总token数
 */
export function estimateTotalTokens(texts: string[]): number {
  return texts.reduce((total, text) => total + estimateTokens(text), 0);
}

/**
 * 检查文本是否超过token限制
 * @param text 需要检查的文本
 * @param maxTokens 最大token限制
 * @returns { isExceeded: boolean, currentTokens: number, maxTokens: number }
 */
export function checkTokenLimit(text: string, maxTokens: number): {
  isExceeded: boolean;
  currentTokens: number;
  maxTokens: number;
} {
  const currentTokens = estimateTokens(text);
  return {
    isExceeded: currentTokens > maxTokens,
    currentTokens,
    maxTokens
  };
}

/**
 * 上下文内容接口
 */
export interface ContextContent {
  type: ContextType;
  content: string;
  priority: number; // 优先级，数字越小越重要
}

/**
 * 估算上下文组合的总token数
 * @param contexts 上下文内容数组
 * @returns { totalTokens: number, breakdown: Record<string, number> }
 */
export function estimateContextTokens(contexts: ContextContent[]): {
  totalTokens: number;
  breakdown: Record<string, number>;
} {
  const breakdown: Record<string, number> = {};
  let totalTokens = 0;

  contexts.forEach(ctx => {
    const tokens = estimateTokens(ctx.content);
    breakdown[ctx.type] = tokens;
    totalTokens += tokens;
  });

  return { totalTokens, breakdown };
}

/**
 * 自动裁剪上下文以符合token限制
 * 按照优先级从低到高删除内容
 * @param contexts 上下文内容数组
 * @param maxTokens 最大token限制
 * @returns 裁剪后的上下文数组
 */
export function autoTrimContexts(
  contexts: ContextContent[],
  maxTokens: number
): {
  trimmedContexts: ContextContent[];
  removedTypes: string[];
  finalTokens: number;
} {
  // 按优先级排序（从高到低）
  const sortedContexts = [...contexts].sort((a, b) => a.priority - b.priority);

  const { totalTokens: originalTokens, breakdown } = estimateContextTokens(sortedContexts);
  let currentTokens = originalTokens;
  const removedTypes: string[] = [];
  let trimmedContexts = [...sortedContexts];

  console.log('=== Token裁剪开始 ===');
  console.log('原始Token数:', originalTokens);
  console.log('最大Token限制:', maxTokens);
  console.log('Token分布:', breakdown);
  
  // 如果已经符合限制，直接返回
  if (currentTokens <= maxTokens) {
    console.log('✓ Token数在限制内，无需裁剪');
    console.log('===================\n');
    return {
      trimmedContexts,
      removedTypes,
      finalTokens: currentTokens
    };
  }

  const excessTokens = currentTokens - maxTokens;
  console.log('需要裁剪Token数:', excessTokens);
  console.log('\n开始裁剪流程：');

  // 从优先级最低的开始删除
  for (let i = trimmedContexts.length - 1; i >= 0; i--) {
    const ctx = trimmedContexts[i];

    // 跳过高优先级内容（优先级1-3不删除）
    if (ctx.priority <= 3) {
      console.log(`  → 跳过高优先级上下文: ${ctx.type} (优先级${ctx.priority})`);
      continue;
    }

    // 计算当前上下文的token数
    const ctxTokens = estimateTokens(ctx.content);
    
    // 删除当前上下文
    console.log(`  → 移除上下文: ${ctx.type} (优先级${ctx.priority}, ${ctxTokens} tokens)`);
    removedTypes.push(ctx.type);
    trimmedContexts = trimmedContexts.filter((_, index) => index !== i);

    // 重新计算token数
    const previousTokens = currentTokens;
    currentTokens = estimateContextTokens(trimmedContexts).totalTokens;
    console.log(`    Token数: ${previousTokens} → ${currentTokens}`);

    // 如果符合限制，停止删除
    if (currentTokens <= maxTokens) {
      console.log(`  ✓ 已达到Token限制要求`);
      break;
    }
  }

  console.log('\n裁剪完成：');
  console.log('裁剪后Token数:', currentTokens);
  console.log('已移除的上下文:', removedTypes.length > 0 ? removedTypes.join(', ') : '无');
  console.log('保留的上下文:', trimmedContexts.map(ctx => `${ctx.type}(${ctx.priority})`).join(', '));
  console.log('===================\n');

  return {
    trimmedContexts,
    removedTypes,
    finalTokens: currentTokens
  };
}

/**
 * 格式化token数为人类可读的字符串
 * @param tokens token数量
 * @returns 格式化的字符串
 */
export function formatTokenCount(tokens: number): string {
  if (tokens < 1000) {
    return `${tokens} tokens`;
  }
  return `${(tokens / 1000).toFixed(1)}K tokens`;
}
