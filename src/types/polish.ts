export interface PolishRequirement {
  id: string;
  content: string;
  category: string;
  priority: number;
  timestamp: string;
  isActive: boolean;
}

export interface PolishConversation {
  id: string;
  requirements: PolishRequirement[];
  messages: PolishMessage[];
  originalContent: string;
  lastPolishedContent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PolishMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  requirements?: string[]; // 关联的需求ID
}

export interface RequirementAnalysis {
  isReplacement: boolean;
  conflictsWith: string[];
  mergesWith: string[];
  category: string;
  priority: number;
}