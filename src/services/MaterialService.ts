export interface OriginalMaterialFile {
  id: string;
  name: string;
  content: string;
  chapterName: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialFile {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export class MaterialService {
  private static readonly ORIGINAL_STORAGE_KEY = 'original_material_files';
  private static readonly MATERIAL_STORAGE_KEY = 'material_files';
  private static readonly MAX_FILES = 10000;

  // 原文件（素材）管理
  static getAllOriginalFiles(): OriginalMaterialFile[] {
    try {
      const stored = localStorage.getItem(this.ORIGINAL_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('获取原素材文件失败:', error);
      return [];
    }
  }

  static saveOriginalFile(name: string, content: string, chapterName: string): OriginalMaterialFile | null {
    try {
      const files = this.getAllOriginalFiles();
      
      if (files.length >= this.MAX_FILES) {
        throw new Error(`原素材文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      const newFile: OriginalMaterialFile = {
        id: `original_material_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        content,
        chapterName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedFiles = [...files, newFile];
      localStorage.setItem(this.ORIGINAL_STORAGE_KEY, JSON.stringify(updatedFiles));
      
      return newFile;
    } catch (error) {
      console.error('保存原素材文件失败:', error);
      throw error;
    }
  }

  static updateOriginalFile(id: string, name: string, content: string, chapterName: string): boolean {
    try {
      const files = this.getAllOriginalFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        return false;
      }

      files[fileIndex] = {
        ...files[fileIndex],
        name,
        content,
        chapterName,
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(this.ORIGINAL_STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新原素材文件失败:', error);
      return false;
    }
  }

  static deleteOriginalFile(id: string): boolean {
    try {
      const files = this.getAllOriginalFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      
      if (updatedFiles.length === files.length) {
        return false;
      }

      localStorage.setItem(this.ORIGINAL_STORAGE_KEY, JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error('删除原素材文件失败:', error);
      return false;
    }
  }

  // 素材文件库管理
  static getAllFiles(): MaterialFile[] {
    try {
      const stored = localStorage.getItem(this.MATERIAL_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('获取素材文件失败:', error);
      return [];
    }
  }

  static saveFile(name: string, content: string): MaterialFile | null {
    try {
      const files = this.getAllFiles();
      
      if (files.length >= this.MAX_FILES) {
        throw new Error(`素材文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      const newFile: MaterialFile = {
        id: `material_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedFiles = [...files, newFile];
      localStorage.setItem(this.MATERIAL_STORAGE_KEY, JSON.stringify(updatedFiles));
      
      return newFile;
    } catch (error) {
      console.error('保存素材文件失败:', error);
      throw error;
    }
  }

  static updateFile(id: string, name: string, content: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        return false;
      }

      files[fileIndex] = {
        ...files[fileIndex],
        name,
        content,
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(this.MATERIAL_STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新素材文件失败:', error);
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

      localStorage.setItem(this.MATERIAL_STORAGE_KEY, JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error('删除素材文件失败:', error);
      return false;
    }
  }

  static getFileById(id: string): MaterialFile | null {
    try {
      const files = this.getAllFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取素材文件失败:', error);
      return null;
    }
  }

  static getOriginalFileById(id: string): OriginalMaterialFile | null {
    try {
      const files = this.getAllOriginalFiles();
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error('获取原素材文件失败:', error);
      return null;
    }
  }
}