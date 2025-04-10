
import React, { createContext, useContext } from 'react';
import { NovelProvider, useNovel, Novel, NovelChapter } from './NovelContext';
import { AiGenerationProvider, useAiGeneration } from './AiGenerationContext';
import { useNovelState } from '@/hooks/useNovelState';

// Integrated AI context type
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

// Internal bridge component that combines NovelContext and AiGenerationContext
function AiContextBridge({ children }: { children: React.ReactNode }) {
  const novel = useNovel();
  const aiGeneration = useAiGeneration();
  
  // Combine all context features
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

// Main AiProvider component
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

// Hook to use the AI context
export function useAi() {
  const context = useContext(AiContext);
  if (context === undefined) {
    throw new Error('useAi must be used within an AiProvider');
  }
  return context;
}

// Re-export types
export type { Novel, NovelChapter };
