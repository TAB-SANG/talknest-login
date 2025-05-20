
import { TagDimensionsFile } from "@/types/tagDimensionsFile";

// 本地存储键名
const STORAGE_KEY = 'tagDimensionsFiles';

// 最大文件数量
const MAX_FILES = 20;

/**
 * 标签维度文件服务类
 */
export class TagDimensionsFileService {
  /**
   * 获取所有标签维度文件
   */
  static getAllFiles(): TagDimensionsFile[] {
    try {
      const filesJson = localStorage.getItem(STORAGE_KEY);
      return filesJson ? JSON.parse(filesJson) : [];
    } catch (error) {
      console.error('读取标签维度文件失败:', error);
      return [];
    }
  }

  /**
   * 保存标签维度文件
   */
  static saveFile(name: string, content: string, tags: string[]): TagDimensionsFile | null {
    try {
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        return null;
      }

      const newFile: TagDimensionsFile = {
        id: crypto.randomUUID(),
        name: name || `标签维度-${files.length + 1}`,
        content,
        createdAt: new Date().toISOString(),
        tags
      };

      files.push(newFile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return newFile;
    } catch (error) {
      console.error('保存标签维度文件失败:', error);
      return null;
    }
  }

  /**
   * 删除标签维度文件
   */
  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error('删除标签维度文件失败:', error);
      return false;
    }
  }

  /**
   * 更新文件名
   */
  static renameFile(id: string, newName: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].name = newName;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('重命名标签维度文件失败:', error);
      return false;
    }
  }

  /**
   * 更新文件内容
   */
  static updateFileContent(id: string, newContent: string, tags: string[]): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].content = newContent;
      files[fileIndex].tags = tags;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新标签维度文件内容失败:', error);
      return false;
    }
  }

  /**
   * 检查是否达到最大文件数量
   */
  static isMaxFilesReached(): boolean {
    return this.getAllFiles().length >= MAX_FILES;
  }

  /**
   * 获取文件数量
   */
  static getFileCount(): number {
    return this.getAllFiles().length;
  }

  /**
   * 获取文件详情
   */
  static getFileById(id: string): TagDimensionsFile | null {
    try {
      const files = this.getAllFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取标签维度文件详情失败:', error);
      return null;
    }
  }
}
