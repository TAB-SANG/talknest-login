import { SimpleRule, SimpleRuleFile } from '@/types/simpleRule';

export class SimpleRuleService {
  private static readonly STORAGE_KEYS = {
    outline: 'outline_simple_rules',
    detailed: 'detailed_outline_simple_rules', 
    chapter: 'chapter_outline_simple_rules'
  };

  private static readonly MAX_FILES = 50;

  // 获取指定类型的所有规则文件
  static getAllRuleFiles(type: 'outline' | 'detailed' | 'chapter'): SimpleRuleFile[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEYS[type]);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error(`获取${type}规则文件失败:`, error);
      return [];
    }
  }

  // 保存规则文件
  static saveRuleFile(type: 'outline' | 'detailed' | 'chapter', name: string, rules: SimpleRule[]): SimpleRuleFile | null {
    try {
      const existingFiles = this.getAllRuleFiles(type);
      
      // 检查文件数量限制
      if (existingFiles.length >= this.MAX_FILES) {
        throw new Error(`规则文件数量不能超过 ${this.MAX_FILES} 个`);
      }

      // 检查文件名是否重复
      if (existingFiles.some(file => file.name === name)) {
        throw new Error('文件名已存在');
      }

      const newFile: SimpleRuleFile = {
        id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        rules: rules.map(rule => ({ ...rule, type })),
        createdAt: new Date().toISOString()
      };

      const updatedFiles = [...existingFiles, newFile];
      localStorage.setItem(this.STORAGE_KEYS[type], JSON.stringify(updatedFiles));
      
      return newFile;
    } catch (error) {
      console.error(`保存${type}规则文件失败:`, error);
      throw error;
    }
  }

  // 删除规则文件
  static deleteRuleFile(type: 'outline' | 'detailed' | 'chapter', id: string): boolean {
    try {
      const existingFiles = this.getAllRuleFiles(type);
      const updatedFiles = existingFiles.filter(file => file.id !== id);
      
      if (updatedFiles.length === existingFiles.length) {
        return false; // 文件不存在
      }

      localStorage.setItem(this.STORAGE_KEYS[type], JSON.stringify(updatedFiles));
      return true;
    } catch (error) {
      console.error(`删除${type}规则文件失败:`, error);
      return false;
    }
  }

  // 重命名规则文件
  static renameRuleFile(type: 'outline' | 'detailed' | 'chapter', id: string, newName: string): boolean {
    try {
      const existingFiles = this.getAllRuleFiles(type);
      
      // 检查新名称是否重复（排除当前文件）
      if (existingFiles.some(file => file.id !== id && file.name === newName)) {
        throw new Error('文件名已存在');
      }

      const fileIndex = existingFiles.findIndex(file => file.id === id);
      if (fileIndex === -1) {
        return false; // 文件不存在
      }

      existingFiles[fileIndex].name = newName;
      localStorage.setItem(this.STORAGE_KEYS[type], JSON.stringify(existingFiles));
      return true;
    } catch (error) {
      console.error(`重命名${type}规则文件失败:`, error);
      throw error;
    }
  }

  // 获取指定文件
  static getRuleFileById(type: 'outline' | 'detailed' | 'chapter', id: string): SimpleRuleFile | null {
    try {
      const files = this.getAllRuleFiles(type);
      return files.find(file => file.id === id) || null;
    } catch (error) {
      console.error(`获取${type}规则文件失败:`, error);
      return null;
    }
  }

  // 获取排序后的规则文件
  static getSortedRuleFiles(type: 'outline' | 'detailed' | 'chapter'): SimpleRuleFile[] {
    try {
      const files = this.getAllRuleFiles(type);
      return files.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      console.error(`获取排序后的${type}规则文件失败:`, error);
      return [];
    }
  }

  // 更新规则文件中的规则
  static updateRuleFileRules(type: 'outline' | 'detailed' | 'chapter', id: string, rules: SimpleRule[]): boolean {
    try {
      const existingFiles = this.getAllRuleFiles(type);
      const fileIndex = existingFiles.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        return false; // 文件不存在
      }

      existingFiles[fileIndex].rules = rules.map(rule => ({ ...rule, type }));
      localStorage.setItem(this.STORAGE_KEYS[type], JSON.stringify(existingFiles));
      return true;
    } catch (error) {
      console.error(`更新${type}规则文件失败:`, error);
      return false;
    }
  }

  // 获取所有规则（扁平化）
  static getAllRules(type: 'outline' | 'detailed' | 'chapter'): SimpleRule[] {
    try {
      const files = this.getAllRuleFiles(type);
      const allRules: SimpleRule[] = [];
      
      files.forEach(file => {
        if (file.rules && Array.isArray(file.rules)) {
          allRules.push(...file.rules);
        }
      });
      
      return allRules;
    } catch (error) {
      console.error(`获取所有${type}规则失败:`, error);
      return [];
    }
  }
}