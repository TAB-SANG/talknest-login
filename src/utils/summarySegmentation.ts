/**
 * 基于ln函数的摘要分段算法
 * 
 * 核心思想：
 * - 使用自然对数函数计算权重，前面章节合并更多，后面章节更细致
 * - 10章倍数节点：50章→10段，60章→10段，70章→10段...
 * - 中间章节策略：51章→11段，52章→12段...59章→19段
 * - 总段数控制在10-20段之间
 */

/**
 * 章节分段信息
 */
export interface ChapterSegment {
  start: number; // 起始章节
  end: number; // 结束章节
  label: string; // 显示标签，例如："1-15章", "48章"
}

/**
 * 分段策略结果
 */
export interface SegmentStrategy {
  segments: ChapterSegment[];
  strategyId: number; // 策略ID，用于判断是否需要重新分段
  totalSegments: number; // 总段数
}

/**
 * 计算给定总章节数的摘要分段策略
 * @param totalChapters 总章节数
 * @returns 分段数组，每个元素表示该段包含的章节范围
 */
export function calculateSegments(totalChapters: number): ChapterSegment[] {
  if (totalChapters <= 0) {
    return [];
  }

  // 确定目标分段数
  // 10章倍数节点固定10段，否则根据余数增加段数
  const isMultipleOfTen = totalChapters % 10 === 0;
  const baseSegments = isMultipleOfTen 
    ? 10 
    : 10 + (totalChapters % 10);
  
  // 如果总章节数小于目标分段数，每章一段
  if (totalChapters < baseSegments) {
    return Array.from({ length: totalChapters }, (_, i) => ({
      start: i + 1,
      end: i + 1,
      label: `${i + 1}章`
    }));
  }

  // 使用ln函数计算每段权重
  const weights: number[] = [];
  for (let i = 0; i < baseSegments; i++) {
    // 后面的章节权重更高（分段更细）
    // 使用 ln(baseSegments - i + 1) 确保最后一段权重最小
    weights.push(Math.log(baseSegments - i + 1));
  }
  
  // 计算总权重
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  
  // 根据权重分配章节
  const segments: ChapterSegment[] = [];
  let currentChapter = 1;
  
  for (let i = 0; i < baseSegments; i++) {
    // 计算本段应该包含的章节数
    const rawSegmentSize = (weights[i] / totalWeight) * totalChapters;
    const segmentSize = Math.max(1, Math.round(rawSegmentSize));
    const endChapter = Math.min(currentChapter + segmentSize - 1, totalChapters);
    
    segments.push({
      start: currentChapter,
      end: endChapter,
      label: formatChapterRange(currentChapter, endChapter)
    });
    
    currentChapter = endChapter + 1;
    
    // 如果已经到达最后一章，提前结束
    if (currentChapter > totalChapters) {
      break;
    }
  }
  
  // 处理可能的剩余章节（由于四舍五入导致）
  if (currentChapter <= totalChapters && segments.length > 0) {
    const lastSegment = segments[segments.length - 1];
    lastSegment.end = totalChapters;
    lastSegment.label = formatChapterRange(lastSegment.start, totalChapters);
  }
  
  return segments;
}

/**
 * 格式化章节范围为显示文本
 * @param start 起始章节
 * @param end 结束章节
 * @returns 格式化的字符串，例如："1-15章", "48章"
 */
export function formatChapterRange(start: number, end: number): string {
  return start === end ? `${start}章` : `${start}-${end}章`;
}

/**
 * 获取摘要分段策略
 * @param totalChapters 总章节数
 * @returns 完整的分段策略，包括段数组和策略ID
 */
export function getSummarySegmentStrategy(totalChapters: number): SegmentStrategy {
  const segments = calculateSegments(totalChapters);
  
  // 策略ID：使用向下取整到10的倍数作为基准
  // 例如：50章→策略50，51章→策略50，59章→策略50，60章→策略60
  const strategyId = Math.floor(totalChapters / 10) * 10;
  
  return {
    segments,
    strategyId,
    totalSegments: segments.length
  };
}

/**
 * 判断是否需要重新生成分段摘要
 * @param currentStrategyId 当前存储的策略ID
 * @param totalChapters 当前小说的总章节数
 * @returns true表示需要重新分段
 */
export function shouldRegenerateSegments(
  currentStrategyId: number,
  totalChapters: number
): boolean {
  const newStrategyId = Math.floor(totalChapters / 10) * 10;
  return currentStrategyId !== newStrategyId;
}

/**
 * 解析章节范围标签，提取起始和结束章节号
 * @param label 章节范围标签，例如："1-15章", "48章"
 * @returns { start: number, end: number } 或 null（解析失败）
 */
export function parseChapterRange(label: string): { start: number; end: number } | null {
  // 移除"章"字
  const cleanLabel = label.replace(/章/g, '');
  
  // 单章格式：例如 "48"
  if (!cleanLabel.includes('-')) {
    const chapterNum = parseInt(cleanLabel, 10);
    if (isNaN(chapterNum)) return null;
    return { start: chapterNum, end: chapterNum };
  }
  
  // 范围格式：例如 "1-15"
  const parts = cleanLabel.split('-');
  if (parts.length !== 2) return null;
  
  const start = parseInt(parts[0], 10);
  const end = parseInt(parts[1], 10);
  
  if (isNaN(start) || isNaN(end)) return null;
  
  return { start, end };
}
