
export type ImportContextType = 'tagsContext' | 'writingContext' | 'summaryContext';

export interface ImportedItem {
  id: string;
  type: string;
  label: string;
}
