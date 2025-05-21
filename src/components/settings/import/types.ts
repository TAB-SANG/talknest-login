
export type ImportContextType = 'tagsContext' | 'writingContext' | 'summaryContext';
export type ImportDialogType = 'novel' | 'knowledgeBase' | 'tagFiles';

export interface ImportedItem {
  id: string;
  type: string;
  label: string;
}
