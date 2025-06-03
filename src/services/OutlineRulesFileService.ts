
import { OutlineRule } from "@/types/outline";

// 规则文件接口
export interface RulesFile {
  id: string;
  name: string;
  rules: OutlineRule[];
  createdAt: string;
  isCloudFile?: boolean;
}

// 本地存储键名
const RULES_FILES_KEY = 'outlineRulesFiles';

// 最大文件数量
const MAX_FILES = 50;

/**
 * 大纲规则文件服务类
 */
export class OutlineRulesFileService {
  /**
   * 获取所有规则文件
   */
  static getAllRulesFiles(): RulesFile[] {
    try {
      const filesJson = localStorage.getItem(RULES_FILES_KEY);
      const files = filesJson ? JSON.parse(filesJson) : [];
      console.log('获取所有规则文件:', files.length, '个');
      return files;
    } catch (error) {
      console.error('读取规则文件失败:', error);
      return [];
    }
  }

  /**
   * 保存规则文件
   */
  static saveRulesFile(name: string, rules: OutlineRule[]): RulesFile | null {
    try {
      const files = this.getAllRulesFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        console.error('达到最大文件数量限制');
        return null;
      }

      const newFile: RulesFile = {
        id: crypto.randomUUID(),
        name: name || `规则文件-${files.length + 1}`,
        rules: rules,
        createdAt: new Date().toISOString()
      };

      files.push(newFile);
      localStorage.setItem(RULES_FILES_KEY, JSON.stringify(files));
      console.log('保存规则文件成功:', newFile.name);
      return newFile;
    } catch (error) {
      console.error('保存规则文件失败:', error);
      return null;
    }
  }

  /**
   * 删除规则文件
   */
  static deleteRulesFile(id: string): boolean {
    try {
      const files = this.getAllRulesFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      localStorage.setItem(RULES_FILES_KEY, JSON.stringify(updatedFiles));
      console.log('删除规则文件成功');
      return true;
    } catch (error) {
      console.error('删除规则文件失败:', error);
      return false;
    }
  }

  /**
   * 重命名规则文件
   */
  static renameRulesFile(id: string, newName: string): boolean {
    try {
      const files = this.getAllRulesFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        console.error('文件不存在');
        return false;
      }
      
      files[fileIndex].name = newName;
      localStorage.setItem(RULES_FILES_KEY, JSON.stringify(files));
      console.log('重命名规则文件成功');
      return true;
    } catch (error) {
      console.error('重命名规则文件失败:', error);
      return false;
    }
  }

  /**
   * 获取规则文件详情
   */
  static getRulesFileById(id: string): RulesFile | null {
    try {
      const files = this.getAllRulesFiles();
      const file = files.find(file => file.id === id) || null;
      if (file) {
        console.log('获取规则文件详情成功:', file.name);
      } else {
        console.log('规则文件不存在:', id);
      }
      return file;
    } catch (error) {
      console.error('获取规则文件详情失败:', error);
      return null;
    }
  }

  /**
   * 按照创建时间排序文件列表
   */
  static getSortedRulesFiles(): RulesFile[] {
    const files = this.getAllRulesFiles();
    return files.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  /**
   * 更新规则文件的规则内容
   */
  static updateRulesFileRules(id: string, rules: OutlineRule[]): boolean {
    try {
      const files = this.getAllRulesFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].rules = rules;
      localStorage.setItem(RULES_FILES_KEY, JSON.stringify(files));
      console.log('更新规则文件内容成功');
      return true;
    } catch (error) {
      console.error('更新规则文件内容失败:', error);
      return false;
    }
  }
}
