import { TagDimensionsFile, TagDimensionsEntry } from "@/types/tagDimensionsFile";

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
   * 创建标签维度文件
   */
  static createFile(name: string, entries: TagDimensionsEntry[]): TagDimensionsFile {
    const newFile: TagDimensionsFile = {
      id: crypto.randomUUID(),
      name: name || `标签维度-${Date.now()}`,
      content: entries.map(entry => entry.content).join('，'),
      createdAt: new Date().toISOString(),
      tags: entries.flatMap(entry => entry.tags)
    };

    const files = this.getAllFiles();
    files.push(newFile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    return newFile;
  }

  /**
   * 保存标签维度文件
   */
  static saveFile(file: TagDimensionsFile): TagDimensionsFile | null {
    try {
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        return null;
      }

      files.push(file);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return file;
    } catch (error) {
      console.error('保存标签维度文件失败:', error);
      return null;
    }
  }

  /**
   * 从内容中提取标签
   * 支持多种格式的标签提取
   */
  static extractTagsFromContent(content: string): string[] {
    try {
      if (!content || typeof content !== 'string') {
        return [];
      }

      // 首先尝试匹配标准格式："以下是生成的标签维度，请在写作时参考这些维度：" 后的内容
      const standardFormatMatch = content.match(/以下是生成的标签维度，请在写作时参考这些维度：\s*\n(.+)/s);
      if (standardFormatMatch && standardFormatMatch[1]) {
        const tagsSection = standardFormatMatch[1].trim();
        // 支持中文逗号、英文逗号和换行符作为分隔符
        return tagsSection.split(/[,，\n]+/).map(tag => tag.trim()).filter(Boolean);
      }
      
      // 检查是否包含冒号，如果包含冒号，尝试提取冒号后的内容
      if (content.includes('：') || content.includes(':')) {
        const colonMatch = content.match(/[：:]\s*(.+)/s);
        if (colonMatch && colonMatch[1]) {
          return colonMatch[1].split(/[,，\n]+/).map(tag => tag.trim()).filter(Boolean);
        }
      }
      
      // 如果以上方法都失败，尝试直接按逗号分割
      if (content.includes('，') || content.includes(',')) {
        return content.split(/[,，]+/).map(tag => tag.trim()).filter(Boolean);
      }
      
      // 如果还是没有找到标签，将整个内容作为一个标签
      // 但过长的内容不适合作为标签，所以设置一个长度限制
      if (content.length < 50) {
        return [content.trim()];
      }
      
      return [];
    } catch (e) {
      console.error('提取标签失败:', e);
      return [];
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
      
      // 如果没有传入标签，尝试从内容中提取
      const tagsToUse = tags.length > 0 ? tags : this.extractTagsFromContent(newContent);
      
      files[fileIndex].content = newContent;
      files[fileIndex].tags = tagsToUse;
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

  /**
   * 按照创建时间排序文件列表
   */
  static getSortedFiles(): TagDimensionsFile[] {
    const files = this.getAllFiles();
    return files.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
}
