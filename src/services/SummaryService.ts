/**
 * SummaryService - 管理章节摘要文件的本地存储
 */

export interface SummaryFile {
  id: string;
  name: string;
  content: string;
  novelId?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'novel_summaries';

export class SummaryService {
  static getAll(): SummaryFile[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get summaries:', error);
      return [];
    }
  }

  static getById(id: string): SummaryFile | null {
    const files = this.getAll();
    return files.find(f => f.id === id) || null;
  }

  static getByNovelId(novelId: string): SummaryFile[] {
    const files = this.getAll();
    return files.filter(f => f.novelId === novelId);
  }

  static save(file: SummaryFile): void {
    try {
      const files = this.getAll();
      const index = files.findIndex(f => f.id === file.id);
      
      if (index >= 0) {
        files[index] = { ...file, updatedAt: new Date().toISOString() };
      } else {
        files.push(file);
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    } catch (error) {
      console.error('Failed to save summary:', error);
      throw error;
    }
  }

  static delete(id: string): void {
    try {
      const files = this.getAll();
      const filtered = files.filter(f => f.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to delete summary:', error);
      throw error;
    }
  }

  static create(name: string, content: string, novelId?: string): SummaryFile {
    const file: SummaryFile = {
      id: `summary_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      content,
      novelId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.save(file);
    return file;
  }

  static getAllFiles(): SummaryFile[] {
    return this.getAll();
  }

  static saveFile(name: string, content: string, novelId?: string): boolean {
    try {
      this.create(name, content, novelId);
      return true;
    } catch (error) {
      console.error('Failed to save file:', error);
      return false;
    }
  }

  static deleteFile(id: string): boolean {
    try {
      this.delete(id);
      return true;
    } catch (error) {
      console.error('Failed to delete file:', error);
      return false;
    }
  }

  static updateFile(id: string, name: string, content: string): SummaryFile | null {
    try {
      const file = this.getById(id);
      if (!file) return null;
      
      file.name = name;
      file.content = content;
      file.updatedAt = new Date().toISOString();
      this.save(file);
      return file;
    } catch (error) {
      console.error('Failed to update file:', error);
      return null;
    }
  }
}
