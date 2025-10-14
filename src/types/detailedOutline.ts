/**
 * 细纲分段生成配置
 */
export interface DetailedOutlineConfig {
  totalChapters: number; // 总章节数
  totalWords: number; // 总字数（章节数×1000 ~ 章节数×5000）
  segmentsCount: number; // 固定10段
  wordsPerSegment: number; // 每段字数（总字数/10）
  chapterRanges: string[]; // 10段的章节范围，例如["1-100章", "101-200章", ...]
}

/**
 * 细纲分段生成进度
 */
export interface DetailedOutlineProgress {
  current: number; // 当前第几段（1-10）
  total: number; // 总段数（固定10）
  currentRange: string; // 当前生成的章节范围
  status: 'idle' | 'generating' | 'success' | 'error';
  segmentContents: string[]; // 已生成的段内容
}

/**
 * 计算细纲分段配置
 */
export function calculateDetailedOutlineConfig(
  totalChapters: number,
  totalWords: number
): DetailedOutlineConfig {
  const segmentsCount = 10;
  const wordsPerSegment = Math.floor(totalWords / segmentsCount);
  
  // 计算每段的章节范围
  const chaptersPerSegment = Math.ceil(totalChapters / segmentsCount);
  const chapterRanges: string[] = [];
  
  for (let i = 0; i < segmentsCount; i++) {
    const start = i * chaptersPerSegment + 1;
    const end = Math.min((i + 1) * chaptersPerSegment, totalChapters);
    chapterRanges.push(`${start}-${end}章`);
  }
  
  return {
    totalChapters,
    totalWords,
    segmentsCount,
    wordsPerSegment,
    chapterRanges
  };
}

/**
 * 验证细纲配置参数
 */
export function validateDetailedOutlineConfig(
  totalChapters: number,
  totalWords: number
): { valid: boolean; error?: string } {
  if (totalChapters <= 0) {
    return { valid: false, error: '章节数必须大于0' };
  }
  
  const minWords = totalChapters * 1000;
  const maxWords = totalChapters * 5000;
  
  if (totalWords < minWords) {
    return { valid: false, error: `总字数不能少于 ${minWords} 字（章节数×1000）` };
  }
  
  if (totalWords > maxWords) {
    return { valid: false, error: `总字数不能超过 ${maxWords} 字（章节数×5000）` };
  }
  
  return { valid: true };
}
