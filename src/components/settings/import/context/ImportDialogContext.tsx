
import React, { createContext, useContext } from 'react';
import { ImportContextType } from '../types';

interface ImportDialogContextType {
  targetContext: ImportContextType;
  dialogType: 'novel' | 'knowledgeBase' | 'tagFiles' | 'outlineFiles';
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
export const getDialogTitle = (dialogType: 'novel' | 'knowledgeBase' | 'tagFiles' | 'outlineFiles', targetContext: ImportContextType): string => {
  switch (dialogType) {
    case 'novel':
      return `从小说库导入内容到${getContextTitle(targetContext)}`;
    case 'knowledgeBase':
      return `从知识库导入内容到${getContextTitle(targetContext)}`;
    case 'tagFiles':
      return `从标签维度文件导入内容到${getContextTitle(targetContext)}`;
    case 'outlineFiles':
      return `从大纲文件导入内容到${getContextTitle(targetContext)}`;
    default:
      return `导入内容到${getContextTitle(targetContext)}`;
  }
};

/**
 * Get dialog description based on dialog type
 */
export const getDialogDescription = (dialogType: 'novel' | 'knowledgeBase' | 'tagFiles' | 'outlineFiles'): string => {
  switch (dialogType) {
    case 'novel':
      return '选择要导入的小说和具体内容项目';
    case 'knowledgeBase':
      return '选择要导入的知识库条目';
    case 'tagFiles':
      return '选择要导入的标签维度文件';
    case 'outlineFiles':
      return '选择要导入的大纲文件';
    default:
      return '选择要导入的内容';
  }
};
