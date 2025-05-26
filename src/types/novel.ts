
export type NovelChapter = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type Novel = {
  id: string;
  title: string;
  description: string;
  chapters: NovelChapter[];
  summary: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type NovelContextType = {
  // Novel management
  novels: Novel[];
  currentNovel: Novel | null;
  createNovel: (title: string, description: string) => Promise<Novel>;
  selectNovel: (id: string) => void;
  
  // Chapter operations
  addChapter: (novelId: string, title: string, content: string) => Promise<NovelChapter>;
  updateChapter: (novelId: string, chapterId: string, title: string, content: string) => Promise<void>;
  deleteChapter: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterUp: (novelId: string, chapterId: string) => Promise<void>;
  moveChapterDown: (novelId: string, chapterId: string) => Promise<void>;
  deleteNovel: (novelId: string) => Promise<void>;
  
  // Data operations
  syncToSupabase: (novelId: string) => Promise<void>;
  loadFromSupabase: () => Promise<void>;
  clearLocalStorage: () => boolean;
  
  // File system operations
  isFileSystemEnabled: boolean;
  isFileSystemSupported: boolean;
  enableFileSystem: () => Promise<boolean>;
  loadFromFileSystem: () => Promise<boolean>;
  exportAllNovels: () => Promise<boolean>;
  importNovels: () => Promise<boolean>;
};

// 修正Message接口，确保timestamp为string类型
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}
