
import { ImportContextType } from '../types';

/**
 * Hook for getting context information
 */
export const useContextInfo = (importTarget: ImportContextType) => {
  /**
   * Get import target title based on context type
   */
  const getImportTargetTitle = () => {
    switch (importTarget) {
      case 'tagsContext':
        return '标签维度上下文';
      case 'writingContext':
        return '写作上下文';
      case 'summaryContext':
        return '摘要上下文';
      case 'outlineContext':
        return '大纲上下文';
      default:
        return '上下文';
    }
  };

  /**
   * Check if context type can import from knowledge base
   */
  const canImportFromKnowledgeBase = () => {
    return importTarget === 'tagsContext';
  };

  /**
   * Check if context type can import from tag files
   */
  const canImportFromTagFiles = () => {
    return importTarget !== 'tagsContext';
  };

  return {
    getImportTargetTitle,
    canImportFromKnowledgeBase,
    canImportFromTagFiles
  };
};
