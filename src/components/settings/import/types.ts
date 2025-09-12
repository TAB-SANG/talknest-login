
export type ImportContextType = 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext' | 'polishContext';
export type ImportDialogType = 'novel' | 'knowledgeBase' | 'tagFiles' | 'outlineFiles' | 'chapterOutlineFiles';

export interface ImportedItem {
  id: string;
  type: string;
  label: string;
}
