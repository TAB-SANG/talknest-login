/**
 * 一键续写功能相关的类型定义
 */

export interface GenerationSettings {
  // 大纲配置
  outlineWordCount: number; // 2000-8000，默认4000
  
  // 细纲配置
  detailedOutlineTotalWords: number; // 20000字
  detailedOutlineSegments: number; // 固定10段
  detailedOutlineWordsPerSegment: number; // 2000字/段
  
  // 章纲配置
  chapterOutlineBatchSize: number; // 默认20章/批
  chapterOutlineWordsPerChapter: number; // 200字/章
  chapterOutlineSupportsResume: boolean; // 支持断点续传，默认true
  
  // 一键续写配置
  continueWordCount: number; // 1000-5000，默认2000
  continueWordMargin: number; // ±300字误差
  continueReadPreviousChapters: number; // 0-5，默认0
  continueReadNextChapters: number; // 0-5，默认1
  customPrompt?: string; // 自定义提示词（可选）
  
  // Token预算配置
  maxContextTokens: number; // 最大上下文token数，默认30000
}

/**
 * 获取默认的生成配置
 */
export function getDefaultGenerationSettings(): GenerationSettings {
  return {
    outlineWordCount: 4000,
    detailedOutlineTotalWords: 20000,
    detailedOutlineSegments: 10,
    detailedOutlineWordsPerSegment: 2000,
    chapterOutlineBatchSize: 20,
    chapterOutlineWordsPerChapter: 200,
    chapterOutlineSupportsResume: true,
    continueWordCount: 2000,
    continueWordMargin: 300,
    continueReadPreviousChapters: 0,
    continueReadNextChapters: 1,
    maxContextTokens: 30000
  };
}

/**
 * 上下文类型（用于Token预算管理）
 */
export type ContextType = 
  | 'chapterOutline'        // 当前章节章纲
  | 'recentChapters'        // 最近N章完整内容
  | 'nearbyChapterOutlines' // 前后M章章纲
  | 'detailedOutline'       // 相关细纲片段
  | 'outline'               // 完整大纲
  | 'layeredSummaries';     // 分层摘要

/**
 * 上下文优先级顺序（数字越小优先级越高）
 */
export const CONTEXT_PRIORITY: Record<ContextType, number> = {
  chapterOutline: 1,
  recentChapters: 2,
  nearbyChapterOutlines: 3,
  detailedOutline: 4,
  outline: 5,
  layeredSummaries: 6
};

/**
 * Token自动裁剪策略（按优先级从低到高删除）
 */
export const AUTO_TRIM_ORDER: ContextType[] = [
  'detailedOutline',  // 先丢弃细纲
  'outline',          // 再丢弃大纲
  'nearbyChapterOutlines' // 最后丢弃章纲
];
