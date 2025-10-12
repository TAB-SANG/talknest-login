import { ChapterOutlineFile, ChapterOutline } from '@/types/outline';

const CHAPTER_OUTLINE_FILES_KEY = 'chapter_outline_files_v2';

export class ChapterOutlineFileService {
  /**
   * 获取所有章纲文件
   */
  static getAllFiles(): ChapterOutlineFile[] {
    try {
      const filesJson = localStorage.getItem(CHAPTER_OUTLINE_FILES_KEY);
      if (!filesJson) return [];
      
      const files = JSON.parse(filesJson);
      return Array.isArray(files) ? files : [];
    } catch (error) {
      console.error('读取章纲文件失败:', error);
      return [];
    }
  }

  /**
   * 按时间排序获取文件
   */
  static getSortedFiles(): ChapterOutlineFile[] {
    const files = this.getAllFiles();
    return files.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  /**
   * 根据ID获取文件
   */
  static getFileById(id: string): ChapterOutlineFile | null {
    const files = this.getAllFiles();
    return files.find(file => file.id === id) || null;
  }

  /**
   * 保存新的章纲文件
   */
  static saveFile(name: string, textContent: string): boolean {
    try {
      const files = this.getAllFiles();
      const newFile: ChapterOutlineFile = {
        id: `chapter_outline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        chapters: [],
        totalChapters: 0,
        currentBatch: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        textContent,
      };
      
      files.push(newFile);
      localStorage.setItem(CHAPTER_OUTLINE_FILES_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('保存章纲文件失败:', error);
      return false;
    }
  }

  /**
   * 更新章纲内容
   */
  static updateTextContent(id: string, textContent: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(f => f.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].textContent = textContent;
      files[fileIndex].updatedAt = new Date().toISOString();
      localStorage.setItem(CHAPTER_OUTLINE_FILES_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新章纲内容失败:', error);
      return false;
    }
  }

  /**
   * 删除章纲文件
   */
  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const filteredFiles = files.filter(file => file.id !== id);
      localStorage.setItem(CHAPTER_OUTLINE_FILES_KEY, JSON.stringify(filteredFiles));
      return true;
    } catch (error) {
      console.error('删除章纲文件失败:', error);
      return false;
    }
  }

  /**
   * 重命名文件
   */
  static renameFile(id: string, newName: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(f => f.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].name = newName;
      files[fileIndex].updatedAt = new Date().toISOString();
      localStorage.setItem(CHAPTER_OUTLINE_FILES_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('重命名章纲文件失败:', error);
      return false;
    }
  }

  /**
   * 清空所有章纲文件
   */
  static clearAllFiles(): boolean {
    try {
      localStorage.removeItem(CHAPTER_OUTLINE_FILES_KEY);
      return true;
    } catch (error) {
      console.error('清空章纲文件失败:', error);
      return false;
    }
  }
}
