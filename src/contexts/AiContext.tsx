
import React, { createContext, useContext } from 'react';
import { NovelProvider, useNovel } from './NovelContext';
import { AiGenerationProvider, useAiGeneration } from './AiGenerationContext';
import { useNovelState } from '@/hooks/useNovelState';
import { Novel, NovelChapter, NovelContextType } from '@/types/novel';

// Integrated AI context type
type AiContextType = NovelContextType & {
  // AI operations
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  
  // Processing states
  isSummaryProcessing: boolean;
  isWritingProcessing: boolean;
  isTagsProcessing: boolean;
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
