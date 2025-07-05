
export type ImportContextType = 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext';
export type ImportDialogType = 'novel' | 'knowledgeBase' | 'tagFiles' | 'outlineFiles' | 'chapterOutlineFiles';

export interface ImportedItem {
  id: string;
  type: string;
  label: string;
}
