export interface ImitationFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export class ImitationService {
  private static readonly STORAGE_KEY = 'imitation_files';
  private static readonly MAX_FILES = 10000;

  static getAllFiles(): ImitationFile[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('获取仿写文件失败:', error);
      return [];
    }
  }

  static saveFile(name: string, content: string): ImitationFile | null {
    try {
      const files = this.getAllFiles();
      
      if (files.length >= this.MAX_FILES) {
        throw new Error(`仿写文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      const newFile: ImitationFile = {
        id: `imitation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedFiles = [...files, newFile];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedFiles));
      
      return newFile;
    } catch (error) {
      console.error('保存仿写文件失败:', error);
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
      console.error('更新仿写文件失败:', error);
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
      console.error('删除仿写文件失败:', error);
      return false;
    }
  }

  static getFileById(id: string): ImitationFile | null {
    try {
      const files = this.getAllFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取仿写文件失败:', error);
      return null;
    }
  }
}