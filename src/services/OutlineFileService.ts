
import { OutlineFile, OutlineRule } from "@/types/outline";

// 本地存储键名
const STORAGE_KEY = 'outlineFiles';

// 最大文件数量
const MAX_FILES = 20;

/**
 * 大纲文件服务类
 */
export class OutlineFileService {
  /**
   * 获取所有大纲文件
   */
  static getAllFiles(): OutlineFile[] {
    try {
      const filesJson = localStorage.getItem(STORAGE_KEY);
      return filesJson ? JSON.parse(filesJson) : [];
    } catch (error) {
      console.error('读取大纲文件失败:', error);
      return [];
    }
  }

  /**
   * 保存大纲文件
   */
  static saveFile(name: string, rules: OutlineRule[]): OutlineFile | null {
    try {
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        return null;
      }

      const newFile: OutlineFile = {
        id: crypto.randomUUID(),
        name: name || `大纲规则-${files.length + 1}`,
        rules: rules,
        createdAt: new Date().toISOString()
      };

      files.push(newFile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return newFile;
    } catch (error) {
      console.error('保存大纲文件失败:', error);
      return null;
    }
  }

  /**
   * 删除大纲文件
   */
  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error('删除大纲文件失败:', error);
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
      console.error('重命名大纲文件失败:', error);
      return false;
    }
  }

  /**
   * 更新文件规则
   */
  static updateFileRules(id: string, rules: OutlineRule[]): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].rules = rules;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新大纲文件规则失败:', error);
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
  static getFileById(id: string): OutlineFile | null {
    try {
      const files = this.getAllFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取大纲文件详情失败:', error);
      return null;
    }
  }

  /**
   * 按照创建时间排序文件列表
   */
  static getSortedFiles(): OutlineFile[] {
    const files = this.getAllFiles();
    return files.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
}
