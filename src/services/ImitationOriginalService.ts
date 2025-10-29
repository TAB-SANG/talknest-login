// 仿写原文件服务 - 管理导入的小说章节等原文件
export interface ImitationOriginalFile {
  id: string;
  novelName: string;
  chapterName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export class ImitationOriginalService {
  private static readonly STORAGE_KEY = 'imitation_original_files';
  private static readonly MAX_FILES = 10000;

  static getAllFiles(): ImitationOriginalFile[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('获取原文件失败:', error);
      return [];
    }
  }

  static saveFile(novelName: string, chapterName: string, content: string): ImitationOriginalFile | null {
    try {
      const files = this.getAllFiles();
      
      if (files.length >= this.MAX_FILES) {
        throw new Error(`原文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      const newFile: ImitationOriginalFile = {
        id: `imitation_original_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        novelName,
        chapterName,
        content,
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

  static updateFile(id: string, novelName: string, chapterName: string, content: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        return false;
      }

      files[fileIndex].novelName = novelName;
      files[fileIndex].chapterName = chapterName;
      files[fileIndex].content = content;
      files[fileIndex].updatedAt = new Date().toISOString();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新原文件失败:', error);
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
      console.error('删除原文件失败:', error);
      return false;
    }
  }

  static getFilesByNovel(novelName: string): ImitationOriginalFile[] {
    const files = this.getAllFiles();
    return files.filter(file => file.novelName === novelName);
  }

  static getNovelNames(): string[] {
    const files = this.getAllFiles();
    const novelNames = [...new Set(files.map(file => file.novelName))];
    return novelNames.sort();
  }
}
