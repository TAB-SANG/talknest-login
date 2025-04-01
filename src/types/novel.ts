
export type NovelChapter = {
  id: string;
  title: string;
  content: string;
  position?: number; // Making this optional to support both models
  createdAt: Date | string;
  updatedAt: Date | string;
};

export type Novel = {
  id: string;
  title: string;
  description: string;
  chapters: NovelChapter[];
  summary: string;
  tags: string[];
  createdAt: Date | string;
  updatedAt: Date | string;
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
  
  // Current state management
  currentContent: string;
  currentChapter: NovelChapter | null;
  summary: string;
  setCurrentContent: React.Dispatch<React.SetStateAction<string>>;
  setCurrentChapter: React.Dispatch<React.SetStateAction<NovelChapter | null>>;
  setSummary: React.Dispatch<React.SetStateAction<string>>;
  
  // Processing states
  isSummaryProcessing: boolean;
  isWritingProcessing: boolean;
  isTagsProcessing: boolean;
  isAiGenerating: boolean;
  isSyncing: boolean;
  
  // Prompts configuration
  tagsContextPrompt: string;
  writingContextPrompt: string;
  summaryContextPrompt: string;
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  setTagsContextPrompt: React.Dispatch<React.SetStateAction<string>>;
  setWritingContextPrompt: React.Dispatch<React.SetStateAction<string>>;
  setSummaryContextPrompt: React.Dispatch<React.SetStateAction<string>>;
  setTagsPrompt: React.Dispatch<React.SetStateAction<string>>;
  setWritingPrompt: React.Dispatch<React.SetStateAction<string>>;
  setSummaryPrompt: React.Dispatch<React.SetStateAction<string>>;
  
  // Data operations
  syncToSupabase: () => Promise<void>;
  loadFromSupabase: () => Promise<void>;
};
