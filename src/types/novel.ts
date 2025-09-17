
export type NovelChapter = {
  id: string;
  title: string;
  content: string;
  position: number;
  volume_id?: string;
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
  cover?: string; // 添加封面字段
  createdAt: Date;
  updatedAt: Date;
};

export type NovelContextType = {
  // Novel management
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<Novel>;
  selectNovel: (id: string) => void;
  updateNovelTitle: (novelId: string, title: string) => Promise<void>;
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>;
  
  // Chapter operations
  addChapter: (novelId: string, title: string, content: string) => Promise<NovelChapter>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  updateChapterTitle: (novelId: string, chapterId: string, title: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  deleteNovel: (novelId: string) => Promise<void>;
  
  // Data operations
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
  clearLocalStorage: () => boolean;
  mergeNovels: (cloudNovels: Novel[]) => Novel[];
  
  // File system operations
  isFileSystemEnabled: boolean;
  isFileSystemSupported: boolean;
  enableFileSystem: () => Promise<boolean>;
  loadFromFileSystem: () => Promise<boolean>;
  exportAllNovels: () => Promise<boolean>;
  importNovels: () => Promise<boolean>;
};

// ⚠️ 重要：不要随意更改此处内容，对话系统时间戳功能完整 ⚠️
// Message 接口使用 string 类型的 timestamp 确保序列化/反序列化的一致性
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // 使用 string 而不是 Date，避免 localStorage 序列化问题
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}
