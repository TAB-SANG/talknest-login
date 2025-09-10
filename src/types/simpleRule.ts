export interface SimpleRule {
  id: string;
  name: string;        // 规则名称（简短描述）
  content: string;     // 规则内容（自由文本）
  type: 'outline' | 'detailed' | 'chapter';
  createdAt: string;
}

export interface SimpleRuleFile {
  id: string;
  name: string;
  rules: SimpleRule[];
  createdAt: string;
  isCloudFile?: boolean;
}