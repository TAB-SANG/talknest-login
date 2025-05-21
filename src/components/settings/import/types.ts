
export type ImportContextType = 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext';
export type ImportDialogType = 'novel' | 'knowledgeBase' | 'tagFiles';

export interface ImportedItem {
  id: string;
  type: string;
  label: string;
}

// Outline rule interface
export interface OutlineRule {
  rule_name: string;
  parameters: number[];
  explanation: string;
}
