
export interface TagDimensionsFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  tags: string[];
}

export interface TagDimensionsEntry {
  id: string;
  content: string;
  explanation: string;
  tags: string[];
}
