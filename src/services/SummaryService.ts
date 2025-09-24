export interface SummaryFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface OriginalFile {
  id: string;
  name: string;
  content: string;
  sourceNote: string;
  createdAt: string;
  updatedAt: string;
}

export class SummaryService {
  private static readonly STORAGE_KEY = 'summary_files';
  private static readonly MAX_FILES = 50;

  static getAllFiles(): SummaryFile[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('获取摘要文件失败:', error);
      return [];
    }
  }

  static saveFile(name: string, content: string): SummaryFile | null {
    try {
      const files = this.getAllFiles();
      
      if (files.length >= this.MAX_FILES) {
        throw new Error(`摘要文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      const newFile: SummaryFile = {
        id: `summary_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedFiles = [...files, newFile];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedFiles));
      
      return newFile;
    } catch (error) {
      console.error('保存摘要文件失败:', error);
      throw error;
    }
  }

  static updateFile(id: string, content: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        return false;
      }

      files[fileIndex].content = content;
      files[fileIndex].updatedAt = new Date().toISOString();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新摘要文件失败:', error);
      return false;
    }
  }

  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      
      if (updatedFiles.length === files.length) {
        return false;
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error('删除摘要文件失败:', error);
      return false;
    }
  }

  static getFileById(id: string): SummaryFile | null {
    try {
      const files = this.getAllFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取摘要文件失败:', error);
      return null;
    }
  }
}

export class OriginalFileService {
  private static readonly STORAGE_KEY = 'original_files';
  private static readonly MAX_FILES = 50;

  static getAllFiles(): OriginalFile[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('获取原文件失败:', error);
      return [];
    }
  }

  static saveFile(name: string, content: string, sourceNote: string): OriginalFile | null {
    try {
      const files = this.getAllFiles();
      
      if (files.length >= this.MAX_FILES) {
        throw new Error(`原文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      const newFile: OriginalFile = {
        id: `original_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        content,
        sourceNote,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedFiles = [...files, newFile];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedFiles));
      
      return newFile;
    } catch (error) {
      console.error('保存原文件失败:', error);
      throw error;
    }
  }

  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      
      if (updatedFiles.length === files.length) {
        return false;
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error('删除原文件失败:', error);
      return false;
    }
  }

  static getFileById(id: string): OriginalFile | null {
    try {
      const files = this.getAllFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取原文件失败:', error);
      return null;
    }
  }
}