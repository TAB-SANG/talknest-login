
export interface OutlineFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface GeneratedOutline {
  id: string;
  title: string;
  content: string;
}

export interface OutlineCollection {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  outlines: GeneratedOutline[];
}

