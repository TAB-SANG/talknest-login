
export interface OutlineRule {
  id: string;
  rule_name: string;
  parameters: string[];
  explanation: string;
  purpose?: string;
  content?: string;
  chapter_cycle?: string;
  placement?: string;
  reader_attraction?: string;
  novel_types?: string;
}

export interface OutlineFile {
  id: string;
  name: string;
  rules: OutlineRule[];
  createdAt: string;
  isGeneratedOutline?: boolean;
  content?: string; // 添加 content 属性用于生成的大纲文件
  outlineContent?: string; // 添加 outlineContent 属性
  isCloudFile?: boolean; // 添加云端文件标记
}

// 添加缺失的类型定义
export interface NovelOutline {
  title: string;
  description: string;
  chapters: OutlineChapter[];
}

export interface OutlineChapter {
  title: string;
  description: string;
  scenes?: OutlineScene[];
}

export interface OutlineScene {
  title: string;
  description: string;
}

// 章纲相关类型定义
export interface ChapterOutline {
  id: string;
  title: string;
  content: string;
  chapterNumber: number;
  createdAt: string;
}

export interface ChapterOutlineFile {
  id: string;
  name: string;
  sourceOutlineId?: string; // 来源大纲ID
  sourceOutlineName?: string; // 来源大纲名称
  chapters: ChapterOutline[];
  totalChapters: number;
  currentBatch: number; // 当前批次
  createdAt: string;
  updatedAt: string;
  // 新增文本内容字段，用于连续显示
  textContent?: string;
  // 云端文件标记
  isCloudFile?: boolean;
}
