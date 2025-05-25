
export interface OutlineRule {
  rule_name: string;
  parameters: string[];
  explanation: string;
  purpose?: string;
  content?: string;
  chapter_cycle?: string;
  placement?: string;
  reader_attraction?: string;
  novel_types?: string;
}

export interface OutlineFile {
  id: string;
  name: string;
  rules: OutlineRule[];
  createdAt: string;
  isGeneratedOutline?: boolean;
  content?: string; // 添加 content 属性用于生成的大纲文件
}
