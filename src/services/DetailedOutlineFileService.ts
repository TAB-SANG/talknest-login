import { OutlineFile } from '@/types/outline';

const DETAILED_OUTLINE_FILES_KEY = 'detailed_outline_files';

export class DetailedOutlineFileService {
  /**
   * 获取所有细纲文件
   */
  static getAllFiles(): OutlineFile[] {
    try {
      const filesJson = localStorage.getItem(DETAILED_OUTLINE_FILES_KEY);
      if (!filesJson) return [];
      
      const files = JSON.parse(filesJson);
      return Array.isArray(files) ? files : [];
    } catch (error) {
      console.error('读取细纲文件失败:', error);
      return [];
    }
  }

  /**
   * 按时间排序获取文件
   */
  static getSortedFiles(): OutlineFile[] {
    const files = this.getAllFiles();
    return files.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  /**
   * 根据ID获取文件
   */
  static getFileById(id: string): OutlineFile | null {
    const files = this.getAllFiles();
    return files.find(file => file.id === id) || null;
  }

  /**
   * 保存新的细纲文件
   */
  static saveFile(name: string, content: string): boolean {
    try {
      const files = this.getAllFiles();
      const newFile: OutlineFile = {
        id: `detailed_outline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        rules: [],
        createdAt: new Date().toISOString(),
        isGeneratedOutline: true,
        outlineContent: content,
      };
      
      files.push(newFile);
      localStorage.setItem(DETAILED_OUTLINE_FILES_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('保存细纲文件失败:', error);
      return false;
    }
  }

  /**
   * 更新细纲内容
   */
  static updateOutlineContent(id: string, content: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(f => f.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].outlineContent = content;
      localStorage.setItem(DETAILED_OUTLINE_FILES_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新细纲内容失败:', error);
      return false;
    }
  }

  /**
   * 删除细纲文件
   */
  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const filteredFiles = files.filter(file => file.id !== id);
      localStorage.setItem(DETAILED_OUTLINE_FILES_KEY, JSON.stringify(filteredFiles));
      return true;
    } catch (error) {
      console.error('删除细纲文件失败:', error);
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
      localStorage.setItem(DETAILED_OUTLINE_FILES_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('重命名细纲文件失败:', error);
      return false;
    }
  }

  /**
   * 清空所有细纲文件
   */
  static clearAllFiles(): boolean {
    try {
      localStorage.removeItem(DETAILED_OUTLINE_FILES_KEY);
      return true;
    } catch (error) {
      console.error('清空细纲文件失败:', error);
      return false;
    }
  }
}
