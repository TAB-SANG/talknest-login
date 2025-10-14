/**
 * 摘要相关的类型定义
 */

/**
 * 单个章节摘要分段
 */
export interface ChapterSummary {
  chapterRange: string; // 例如："1-15章", "48章"
  content: string; // 摘要内容，通常100-300字
  generatedAt: string; // 生成时间
  tokenCount?: number; // 该段的token数（可选，用于优化）
}

/**
 * 小说摘要文件
 */
export interface NovelSummaryFile {
  id: string;
  name: string; // 与小说名称一致
  novelId: string;
  novelName: string;
  generatedUpToChapter: number; // 已生成摘要到第几章
  totalChapters: number; // 小说总章节数
  lastUpdated: string; // 最后更新时间
  currentSegmentStrategy: number; // 当前分段策略ID（用于判断是否需要重新分段）
  segments: ChapterSummary[]; // 分段摘要数组（10-20段）
  overallSummary?: string; // 可选的总体摘要（暂不实现）
}

/**
 * 摘要生成任务状态
 */
export interface SummaryGenerationTask {
  novelId: string;
  novelName: string;
  currentChapter: number;
  totalChapters: number;
  status: 'idle' | 'generating' | 'success' | 'error';
  error?: string;
  progress: number; // 0-100
}
