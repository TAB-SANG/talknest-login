
import React, { createContext, useContext } from 'react';
import useAiOperations from '@/hooks/useAiOperations';
import { Novel } from '@/types/novel';

// AI Generation context types
type AiGenerationContextType = {
  // AI operations
  generateSummary: (novelId: string) => Promise<string>;
  generateNextChapter: (novelId: string, prompt: string) => Promise<string>;
  generateTagDimensions: (prompt: string) => Promise<string[]>;
  
  // Processing states
  isSummaryProcessing: boolean;
  isWritingProcessing: boolean;
  isTagsProcessing: boolean;
};

const AiGenerationContext = createContext<AiGenerationContextType | undefined>(undefined);

export function AiGenerationProvider({ 
  children, 
  novels, 
  updateNovelSummary 
}: { 
  children: React.ReactNode;
  novels: Novel[];
  updateNovelSummary: (novelId: string, summary: string) => void;
}) {
  const { 
    generateSummary, 
    generateNextChapter, 
    generateTagDimensions,
    isSummaryProcessing,
    isWritingProcessing,
    isTagsProcessing
  } = useAiOperations(novels, updateNovelSummary);

  return (
    <AiGenerationContext.Provider
      value={{
        generateSummary,
        generateNextChapter,
        generateTagDimensions,
        isSummaryProcessing,
        isWritingProcessing,
        isTagsProcessing,
      }}
    >
      {children}
    </AiGenerationContext.Provider>
  );
}

export function useAiGeneration() {
  const context = useContext(AiGenerationContext);
  if (context === undefined) {
    throw new Error('useAiGeneration must be used within an AiGenerationProvider');
  }
  return context;
}
