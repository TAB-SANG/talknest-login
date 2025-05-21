
export interface OutlineRule {
  rule_name: string;
  parameters: number[];
  explanation: string;
}

export interface OutlineFile {
  id: string;
  name: string;
  rules: OutlineRule[];
}
