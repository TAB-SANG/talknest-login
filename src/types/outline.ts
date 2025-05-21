
export interface OutlineRule {
  rule_name: string;
  parameters: number[];
  explanation: string;
}

export interface OutlineFile {
  id: string;
  name: string;
  rules: OutlineRule[];
  createdAt: string;
}

export interface NovelOutline {
  title: string;
  description: string;
  chapters: OutlineChapter[];
}

export interface OutlineChapter {
  title: string;
  description: string;
  scenes?: OutlineScene[];
}

export interface OutlineScene {
  description: string;
  characters?: string[];
  setting?: string;
  purpose?: string;
}
