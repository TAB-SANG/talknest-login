import { OutlineFile, OutlineRule, NovelOutline, OutlineChapter, OutlineScene } from "@/types/outline";

// 本地存储键名
const STORAGE_KEY = 'outlineFiles';
const GENERATED_OUTLINES_KEY = 'generatedOutlines';

// 最大文件数量
const MAX_FILES = 50;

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
      const files = filesJson ? JSON.parse(filesJson) : [];
      console.log('获取所有大纲文件:', files.length, '个');
      return files;
    } catch (error) {
      console.error('读取大纲文件失败:', error);
      return [];
    }
  }

  /**
   * 保存大纲文件（支持云端同步）
   */
  static saveFile(name: string, rules: OutlineRule[], userId?: string): OutlineFile | null {
    try {
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        console.error('达到最大文件数量限制');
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
      console.log('保存大纲文件成功:', newFile.name);
      
      // 如果有用户ID，同步到云端
      if (userId) {
        import('./CloudOutlineService').then(({ CloudOutlineService }) => {
          CloudOutlineService.saveToCloud(newFile, userId);
        });
      }
      
      return newFile;
    } catch (error) {
      console.error('保存大纲文件失败:', error);
      return null;
    }
  }

  /**
   * 保存生成的大纲文本文件（支持云端同步）
   */
  static saveGeneratedOutlineText(title: string, content: string, userId?: string): OutlineFile | null {
    try {
      console.log('开始保存生成的大纲文本:', title);
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        console.error('达到最大文件数量限制');
        return null;
      }

      // 创建一个特殊的文件结构用于存储生成的大纲文本
      const newFile: OutlineFile = {
        id: crypto.randomUUID(),
        name: title || `生成的大纲-${new Date().toLocaleString('zh-CN', { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit' 
        })}`,
        rules: [], // 生成的大纲文本不包含规则
        createdAt: new Date().toISOString(),
        // 添加额外字段来存储大纲文本内容
        isGeneratedOutline: true,
        outlineContent: content
      };

      files.push(newFile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      console.log('保存生成的大纲文本成功:', newFile.name);
      
      // 如果有用户ID，同步到云端
      if (userId) {
        import('./CloudOutlineService').then(({ CloudOutlineService }) => {
          CloudOutlineService.saveToCloud(newFile, userId);
        });
      }
      
      return newFile;
    } catch (error) {
      console.error('保存生成的大纲文本失败:', error);
      return null;
    }
  }

  /**
   * 更新大纲内容
   */
  static updateOutlineContent(id: string, content: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        console.error('文件不存在');
        return false;
      }

      // 更新大纲内容
      files[fileIndex].outlineContent = content;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      console.log('更新大纲内容成功');
      return true;
    } catch (error) {
      console.error('更新大纲内容失败:', error);
      return false;
    }
  }

  /**
   * 删除大纲文件（支持云端同步）
   */
  static deleteFile(id: string, userId?: string): boolean {
    try {
      const files = this.getAllFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedFiles));
      console.log('删除大纲文件成功');
      
      // 如果有用户ID，从云端删除
      if (userId) {
        import('./CloudOutlineService').then(({ CloudOutlineService }) => {
          CloudOutlineService.deleteFromCloud(id, userId);
        });
      }
      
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
      
      if (fileIndex === -1) {
        console.error('文件不存在');
        return false;
      }
      
      files[fileIndex].name = newName;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      console.log('重命名文件成功');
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
   * 添加规则到文件
   */
  static addRuleToFile(id: string, rule: OutlineRule): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      // 检查规则名称是否已存在
      const ruleExists = files[fileIndex].rules.some(r => r.rule_name === rule.rule_name);
      if (ruleExists) return false;
      
      files[fileIndex].rules.push(rule);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('添加规则失败:', error);
      return false;
    }
  }

  /**
   * 更新文件中的规则
   */
  static updateRule(id: string, oldRuleName: string, newRule: OutlineRule): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      const ruleIndex = files[fileIndex].rules.findIndex(r => r.rule_name === oldRuleName);
      if (ruleIndex === -1) return false;
      
      files[fileIndex].rules[ruleIndex] = newRule;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('更新规则失败:', error);
      return false;
    }
  }

  /**
   * 删除文件中的规则
   */
  static deleteRule(id: string, ruleName: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) return false;
      
      files[fileIndex].rules = files[fileIndex].rules.filter(r => r.rule_name !== ruleName);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      return true;
    } catch (error) {
      console.error('删除规则失败:', error);
      return false;
    }
  }

  /**
   * 获取所有生成的大纲
   */
  static getAllGeneratedOutlines(): NovelOutline[] {
    try {
      const outlinesJson = localStorage.getItem(GENERATED_OUTLINES_KEY);
      const outlines = outlinesJson ? JSON.parse(outlinesJson) : [];
      console.log('获取生成的大纲:', outlines.length, '个');
      return outlines;
    } catch (error) {
      console.error('读取生成的大纲失败:', error);
      return [];
    }
  }

  /**
   * 保存生成的大纲
   */
  static saveGeneratedOutline(title: string, content: string): NovelOutline | null {
    try {
      console.log('开始保存生成的大纲:', title);
      const outlines = this.getAllGeneratedOutlines();
      
      // 尝试解析大纲内容为结构化数据
      let parsedOutline: NovelOutline;
      
      try {
        // 尝试解析JSON格式
        parsedOutline = JSON.parse(content);
        console.log('解析JSON格式大纲成功');
      } catch (e) {
        // 如果解析失败，创建简单结构
        console.log('创建简单格式大纲');
        parsedOutline = {
          title: title,
          description: "自动生成的大纲",
          chapters: [{
            title: "第一章",
            description: content
          }]
        };
      }
      
      outlines.push(parsedOutline);
      localStorage.setItem(GENERATED_OUTLINES_KEY, JSON.stringify(outlines));
      console.log('保存生成的大纲成功');
      return parsedOutline;
    } catch (error) {
      console.error('保存生成的大纲失败:', error);
      return null;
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
      const file = files.find(file => file.id === id) || null;
      if (file) {
        console.log('获取文件详情成功:', file.name);
      } else {
        console.log('文件不存在:', id);
      }
      return file;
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

  /**
   * 导入JSON格式的大纲规则
   */
  static importRules(jsonContent: string): OutlineRule[] | null {
    try {
      const parsedRules = JSON.parse(jsonContent);
      
      if (Array.isArray(parsedRules)) {
        // 验证每条规则的结构
        const validRules = parsedRules.filter(rule => 
          rule.rule_name && 
          Array.isArray(rule.parameters) && 
          rule.explanation
        );
        
        return validRules;
      }
      
      return null;
    } catch (error) {
      console.error('导入大纲规则失败:', error);
      return null;
    }
  }

  /**
   * 导出规则为JSON字符串
   */
  static exportRulesToJson(rules: OutlineRule[]): string {
    return JSON.stringify(rules, null, 2);
  }

  /**
   * 从云端加载并合并文件
   */
  static async loadAndMergeFromCloud(userId: string): Promise<OutlineFile[]> {
    try {
      const { CloudOutlineService } = await import('./CloudOutlineService');
      const localFiles = this.getAllFiles();
      const cloudFiles = await CloudOutlineService.loadFromCloud(userId);
      
      const mergedFiles = CloudOutlineService.mergeLocalAndCloudFiles(localFiles, cloudFiles);
      
      // 更新本地存储
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedFiles));
      
      return mergedFiles;
    } catch (error) {
      console.error('加载云端文件失败:', error);
      return this.getAllFiles();
    }
  }

  /**
   * 同步本地文件到云端
   */
  static async syncToCloud(userId: string): Promise<void> {
    try {
      const { CloudOutlineService } = await import('./CloudOutlineService');
      const localFiles = this.getAllFiles();
      await CloudOutlineService.syncLocalToCloud(localFiles, userId);
    } catch (error) {
      console.error('同步到云端失败:', error);
    }
  }
}
