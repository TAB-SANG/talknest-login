
export type NovelChapter = {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Novel = {
  id: string;
  title: string;
  description: string;
  chapters: NovelChapter[];
  summary: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

export type AiContextType = {
  // Novel management
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<void>;
  selectNovel: (id: string) => void;
  
  // Chapter operations
  addChapter: (novelId: string, title: string, content: string) => Promise<void>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  
  // AI operations
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  
  // Processing states
  isSummaryProcessing: boolean;
  isWritingProcessing: boolean;
  isTagsProcessing: boolean;
  
  // Data operations
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
};
