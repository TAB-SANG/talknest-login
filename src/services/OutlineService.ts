
import { v4 as uuidv4 } from 'uuid';
import { OutlineFile, OutlineCollection, GeneratedOutline } from '@/types/outlineFile';

// 模拟本地存储，实际应用中可以连接到 Supabase 或其他后端
class OutlineService {
  private static outlineFiles: OutlineFile[] = [];
  private static outlineCollections: OutlineCollection[] = [];

  // 大纲文件操作
  static getOutlineFiles(): OutlineFile[] {
    const storedFiles = localStorage.getItem('outlineFiles');
    if (storedFiles) {
      this.outlineFiles = JSON.parse(storedFiles);
    }
    return this.outlineFiles;
  }

  static saveOutlineFile(file: OutlineFile): OutlineFile {
    const existingIndex = this.outlineFiles.findIndex(f => f.id === file.id);
    
    if (existingIndex >= 0) {
      this.outlineFiles[existingIndex] = {
        ...file,
        updatedAt: new Date().toISOString()
      };
    } else {
      const newFile: OutlineFile = {
        ...file,
        id: file.id || uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.outlineFiles.push(newFile);
    }
    
    localStorage.setItem('outlineFiles', JSON.stringify(this.outlineFiles));
    return existingIndex >= 0 ? this.outlineFiles[existingIndex] : this.outlineFiles[this.outlineFiles.length - 1];
  }

  static deleteOutlineFile(id: string): boolean {
    const initialLength = this.outlineFiles.length;
    this.outlineFiles = this.outlineFiles.filter(file => file.id !== id);
    
    if (initialLength !== this.outlineFiles.length) {
      localStorage.setItem('outlineFiles', JSON.stringify(this.outlineFiles));
      return true;
    }
    return false;
  }

  static getOutlineFileById(id: string): OutlineFile | undefined {
    return this.outlineFiles.find(file => file.id === id);
  }

  // 生成大纲集合操作
  static getOutlineCollections(): OutlineCollection[] {
    const storedCollections = localStorage.getItem('outlineCollections');
    if (storedCollections) {
      this.outlineCollections = JSON.parse(storedCollections);
    }
    return this.outlineCollections;
  }

  static saveOutlineCollection(collection: OutlineCollection): OutlineCollection {
    const existingIndex = this.outlineCollections.findIndex(c => c.id === collection.id);
    
    if (existingIndex >= 0) {
      this.outlineCollections[existingIndex] = {
        ...collection,
        updatedAt: new Date().toISOString()
      };
    } else {
      const newCollection: OutlineCollection = {
        ...collection,
        id: collection.id || uuidv4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        outlines: collection.outlines || []
      };
      this.outlineCollections.push(newCollection);
    }
    
    localStorage.setItem('outlineCollections', JSON.stringify(this.outlineCollections));
    return existingIndex >= 0 ? this.outlineCollections[existingIndex] : this.outlineCollections[this.outlineCollections.length - 1];
  }

  static deleteOutlineCollection(id: string): boolean {
    const initialLength = this.outlineCollections.length;
    this.outlineCollections = this.outlineCollections.filter(collection => collection.id !== id);
    
    if (initialLength !== this.outlineCollections.length) {
      localStorage.setItem('outlineCollections', JSON.stringify(this.outlineCollections));
      return true;
    }
    return false;
  }

  static getOutlineCollectionById(id: string): OutlineCollection | undefined {
    return this.outlineCollections.find(collection => collection.id === id);
  }

  // 清除所有数据（仅用于测试）
  static clearAll(): void {
    localStorage.removeItem('outlineFiles');
    localStorage.removeItem('outlineCollections');
    this.outlineFiles = [];
    this.outlineCollections = [];
  }

  // 获取文件数量
  static getFileCount(): number {
    return this.getOutlineFiles().length;
  }

  // 获取集合数量
  static getCollectionCount(): number {
    return this.getOutlineCollections().length;
  }
}

export default OutlineService;

