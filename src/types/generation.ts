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
  continueReadPreviousChapters: number; // 0-5，默认0，读取前N章完整内容
  continueReadPreviousChapterOutlines: number; // 0-10，默认2，向前读取章纲数
  continueReadNextChapterOutlines: number; // 0-10，默认2，向后读取章纲数
  continueReadPreviousSummaries: number; // 0-10，默认0，向前读取摘要数
  enableOutlineReading: boolean; // 是否读取大纲，默认true
  customPrompt?: string; // 自定义提示词（可选）
  
  // 仿写库和素材库配置（暂不实现文件选择）
  enableImitationReading: boolean; // 是否读取仿写库，默认false
  selectedImitationFileIds: string[]; // 选中的仿写库文件ID列表
  enableMaterialReading: boolean; // 是否读取素材库，默认false
  selectedMaterialFileIds: string[]; // 选中的素材库文件ID列表
  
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
    continueReadPreviousChapterOutlines: 2,
    continueReadNextChapterOutlines: 2,
    continueReadPreviousSummaries: 0,
    enableOutlineReading: true,
    enableImitationReading: false,
    selectedImitationFileIds: [],
    enableMaterialReading: false,
    selectedMaterialFileIds: [],
    maxContextTokens: 30000
  };
}

/**
 * 上下文类型（用于Token预算管理）
 */
export type ContextType = 
  | 'chapterOutline'           // 当前章节章纲（优先级1）
  | 'recentChapters'           // 最近N章完整内容（优先级2）
  | 'nearbyChapterOutlines'    // 前后M章章纲（优先级3）
  | 'previousChapterOutlines'  // 前N章章纲（优先级4）
  | 'previousSummaries'        // 前N章摘要（优先级5）
  | 'detailedOutline'          // 相关细纲片段（优先级6）
  | 'outline'                  // 完整大纲（优先级7）
  | 'layeredSummaries'         // 分层摘要（优先级8）
  | 'imitationContent'         // 仿写库内容（优先级9）
  | 'materialContent';         // 素材库内容（优先级10）

/**
 * 上下文优先级顺序（数字越小优先级越高）
 */
export const CONTEXT_PRIORITY: Record<ContextType, number> = {
  chapterOutline: 1,
  recentChapters: 2,
  nearbyChapterOutlines: 3,
  previousChapterOutlines: 4,
  previousSummaries: 5,
  detailedOutline: 6,
  outline: 7,
  layeredSummaries: 8,
  imitationContent: 9,
  materialContent: 10
};

/**
 * Token自动裁剪策略（按优先级从低到高删除）
 */
export const AUTO_TRIM_ORDER: ContextType[] = [
  'materialContent',         // 最先丢弃素材库
  'imitationContent',        // 然后丢弃仿写库
  'layeredSummaries',        // 然后丢弃分层摘要
  'outline',                 // 然后丢弃大纲
  'detailedOutline',         // 然后丢弃细纲
  'previousSummaries',       // 然后丢弃前N章摘要
  'previousChapterOutlines', // 最后丢弃前N章章纲
  // 注意：不丢弃 chapterOutline, recentChapters, nearbyChapterOutlines
];
