import React, { createContext, useContext } from 'react';
import { ImportContextType } from '../types';

interface ImportDialogContextType {
  targetContext: ImportContextType;
  dialogType: 'novel' | 'knowledgeBase' | 'tagFiles' | 'outlineFiles' | 'chapterOutlineFiles';
}

const ImportDialogContext = createContext<ImportDialogContextType | undefined>(undefined);

export const ImportDialogProvider: React.FC<ImportDialogContextType & { children: React.ReactNode }> = ({
  targetContext,
  dialogType,
  children
}) => {
  return (
    <ImportDialogContext.Provider value={{ targetContext, dialogType }}>
      {children}
    </ImportDialogContext.Provider>
  );
};

export const useImportDialog = () => {
  const context = useContext(ImportDialogContext);
  
  if (!context) {
    throw new Error('useImportDialog must be used within a ImportDialogProvider');
  }
  
  return context;
};

/**
 * Get context title based on context type
 */
export const getContextTitle = (targetContext: ImportContextType): string => {
  switch (targetContext) {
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
 * Get dialog title based on dialog type and target context
 */
export const getDialogTitle = (dialogType: string, targetContext: string): string => {
  switch (dialogType) {
    case 'novel':
      return '从小说库导入';
    case 'knowledgeBase':
      return '从知识库导入';
    case 'tagFiles':
      return '从标签维度文件导入';
    case 'outlineFiles':
      return '从大纲文件导入';
    case 'outlineRules':
      return '从大纲规则导入';
    case 'chapterOutlineFiles':
      return '从章纲文件导入';
    default:
      return '导入内容';
  }
};

/**
 * Get dialog description based on dialog type
 */
export const getDialogDescription = (dialogType: string): string => {
  switch (dialogType) {
    case 'novel':
      return '选择要导入的小说章节或摘要';
    case 'knowledgeBase':
      return '选择要导入的知识库条目';
    case 'tagFiles':
      return '选择要导入的标签维度文件';
    case 'outlineFiles':
      return '选择要导入的大纲文件';
    case 'outlineRules':
      return '选择要导入的大纲规则';
    case 'chapterOutlineFiles':
      return '选择要导入的章纲文件';
    default:
      return '选择要导入的内容';
  }
};
