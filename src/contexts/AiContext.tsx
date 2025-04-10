
import React, { createContext, useContext, useEffect } from 'react';
import { useNovelState } from '@/hooks/useNovelState';
import { useAuth } from '@/hooks/useAuth';
import { NovelProvider, useNovel, Novel, NovelChapter } from './NovelContext';
import { AiGenerationProvider, useAiGeneration } from './AiGenerationContext';

// 整合AI上下文类型
type AiContextType = {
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
  clearLocalStorage: () => boolean;
};

const AiContext = createContext<AiContextType | undefined>(undefined);

// 内部组件，桥接NovelContext和AiGenerationContext
function AiContextBridge({ children }: { children: React.ReactNode }) {
  const novel = useNovel();
  const aiGeneration = useAiGeneration();
  const { user } = useAuth();
  
  // 自动加载用户数据
  useEffect(() => {
    if (user) {
      // 用户登录后尝试从Supabase加载数据
      novel.loadFromSupabase().catch(error => {
        console.error('自动加载云端数据失败:', error);
      });
    }
  }, [user]);
  
  // 合并两个上下文的所有功能
  const combinedContext: AiContextType = {
    ...novel,
    ...aiGeneration,
  };
  
  return (
    <AiContext.Provider value={combinedContext}>
      {children}
    </AiContext.Provider>
  );
}

// 主AiProvider组件
export function AiProvider({ children }: { children: React.ReactNode }) {
  const { novels, setNovels } = useNovelState();
  
  return (
    <NovelProvider>
      <AiGenerationProvider novels={novels} setNovels={setNovels}>
        <AiContextBridge>
          {children}
        </AiContextBridge>
      </AiGenerationProvider>
    </NovelProvider>
  );
}

// 使用AiContext的hook
export function useAi() {
  const context = useContext(AiContext);
  if (context === undefined) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
}

// 重新导出相关类型，以便其他文件可以从这里导入
export type { Novel, NovelChapter };
