
// 导入的内容类型
export type ImportContextType = 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext';

// 导入的项目
export interface ImportedItem {
  id: string;
  type: string;
  label: string;
  content?: string;
}

export interface ContentSection {
  id: string;
  title: string;
  content: string;
}
