import { OutlineFile, OutlineRule, NovelOutline, OutlineChapter, OutlineScene } from "@/types/outline";

// 本地存储键名 - 完全分离存储，确保大纲数据不会进入小说存储
const STORAGE_KEY = 'outlineFiles';
const GENERATED_OUTLINES_KEY = 'generatedOutlines';
const OUTLINE_TEXT_FILES_KEY = 'outlineTextFiles'; // 专门用于存储生成的大纲文本文件

// 最大文件数量
const MAX_FILES = 10000;

/**
 * 大纲文件服务类
 */
export class OutlineFileService {
  /**
   * 一次性数据迁移 - 将错误保存在小说存储中的大纲移动到正确位置
   */
  static migrateOutlineData(): void {
    try {
      // 检查是否已经迁移过
      const migrationFlag = localStorage.getItem('outline_migration_completed_v2');
      if (migrationFlag === 'true') {
        return;
      }

      console.log('开始迁移大纲数据...');
      
      // 从小说存储中查找并移动大纲数据
      const novelsJson = localStorage.getItem('novels');
      if (novelsJson) {
        const novels = JSON.parse(novelsJson);
        const validNovels = [];
        const migratedOutlines = [];

        novels.forEach((item: any) => {
          // 检查是否是真正的小说（有 chapters 属性）还是错误的大纲数据
          if (item.chapters && Array.isArray(item.chapters) && !item.rules && !item.isGeneratedOutline && !item.outlineContent) {
            // 这是真正的小说
            validNovels.push(item);
          } else if (item.isGeneratedOutline || item.outlineContent || item.rules) {
            // 这是错误保存的大纲数据，需要迁移
            migratedOutlines.push(item);
            console.log('发现需要迁移的大纲:', item.name || item.title);
          }
        });

        // 如果发现需要迁移的数据
        if (migratedOutlines.length > 0) {
          // 更新小说存储，移除大纲数据
          this.forceSave('novels', validNovels);
          console.log('已清理小说存储中的', migratedOutlines.length, '个错误大纲数据');

          // 将大纲数据移动到正确的存储位置
          const existingOutlineFiles = this.getAllOutlineTextFiles();
          const updatedOutlineFiles = [...existingOutlineFiles, ...migratedOutlines];
          this.forceSave(OUTLINE_TEXT_FILES_KEY, updatedOutlineFiles);
          console.log('已将大纲数据迁移到正确位置');
        }
      }

      // 标记迁移完成
      localStorage.setItem('outline_migration_completed_v2', 'true');
      console.log('大纲数据迁移完成');
    } catch (error) {
      console.error('大纲数据迁移失败:', error);
    }
  }

  /**
   * 获取所有大纲规则文件
   */
  static getAllFiles(): OutlineFile[] {
    try {
      // 执行数据迁移
      this.migrateOutlineData();
      
      const filesJson = localStorage.getItem(STORAGE_KEY);
      const files = filesJson ? JSON.parse(filesJson) : [];
      console.log('获取所有大纲规则文件:', files.length, '个');
      return files;
    } catch (error) {
      console.error('读取大纲文件失败:', error);
      return [];
    }
  }

  /**
   * 获取所有生成的大纲文本文件 - 使用独立存储
   */
  static getAllOutlineTextFiles(): OutlineFile[] {
    try {
      const filesJson = localStorage.getItem(OUTLINE_TEXT_FILES_KEY);
      const files = filesJson ? JSON.parse(filesJson) : [];
      console.log('获取所有生成的大纲文本文件:', files.length, '个');
      return files;
    } catch (error) {
      console.error('读取生成的大纲文本文件失败:', error);
      return [];
    }
  }

  /**
   * 强制同步保存到localStorage（确保写入完成）
   */
  private static forceSave(key: string, data: any): boolean {
    try {
      const jsonData = JSON.stringify(data);
      localStorage.setItem(key, jsonData);
      // 验证写入是否成功
      const saved = localStorage.getItem(key);
      if (saved !== jsonData) {
        console.error('数据写入验证失败，重试...');
        localStorage.setItem(key, jsonData);
        const retryCheck = localStorage.getItem(key);
        return retryCheck === jsonData;
      }
      return true;
    } catch (error) {
      console.error('强制保存失败:', error);
      return false;
    }
  }

  /**
   * 保存大纲文件（规则类型）- 确保不会保存到小说存储
   */
  static saveFile(name: string, rules: OutlineRule[]): OutlineFile | null {
    try {
      console.log('开始保存大纲规则文件:', name, '规则数量:', rules.length);
      
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        console.error('达到最大文件数量限制');
        return null;
      }

      // 确保规则数据完整性
      const validatedRules = rules.map(rule => ({
        id: rule.id || crypto.randomUUID(),
        rule_name: rule.rule_name || '未命名规则',
        parameters: rule.parameters || ['默认参数'],
        explanation: rule.explanation || '无说明',
        purpose: rule.purpose || '',
        content: rule.content || '',
        chapter_cycle: rule.chapter_cycle || '',
        placement: rule.placement || '',
        reader_attraction: rule.reader_attraction || '',
        novel_types: rule.novel_types || ''
      }));

      const newFile: OutlineFile = {
        id: crypto.randomUUID(),
        name: name || `大纲规则-${files.length + 1}`,
        rules: validatedRules,
        createdAt: new Date().toISOString(),
        isGeneratedOutline: false
      };

      files.push(newFile);
      // 确保保存到正确的存储键，不是小说存储
      const success = this.forceSave(STORAGE_KEY, files);
      if (!success) {
        console.error('保存大纲规则文件失败: 写入验证失败');
        return null;
      }
      console.log('保存大纲规则文件成功:', newFile.name, '文件ID:', newFile.id);
      return newFile;
    } catch (error) {
      console.error('保存大纲文件失败:', error);
      return null;
    }
  }

  /**
   * 保存生成的大纲文本文件 - 确保使用独立存储，绝不保存到小说存储
   */
  static saveGeneratedOutlineText(title: string, content: string): OutlineFile | null {
    try {
      console.log('开始保存生成的大纲文本:', title, '内容长度:', content.length);
      
      // 使用独立的存储获取现有文件
      const files = this.getAllOutlineTextFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        console.error('达到最大文件数量限制');
        return null;
      }

      const fileName = title?.trim() || `生成的大纲-${new Date().toLocaleString('zh-CN', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`;

      const newFile: OutlineFile = {
        id: crypto.randomUUID(),
        name: fileName,
        rules: [], // 生成的大纲文本不包含规则
        createdAt: new Date().toISOString(),
        isGeneratedOutline: true,
        outlineContent: content || '' // 允许空内容用于新建文件
      };

      files.push(newFile);
      // 绝对确保保存到独立的存储键，绝不是小说存储 'novels'
      const success = this.forceSave(OUTLINE_TEXT_FILES_KEY, files);
      if (!success) {
        console.error('保存生成的大纲文本失败: 写入验证失败');
        return null;
      }
      console.log('保存生成的大纲文本成功:', newFile.name, '文件ID:', newFile.id);
      
      // 额外验证：确保没有误保存到小说存储
      const novelsStorage = localStorage.getItem('novels');
      if (novelsStorage) {
        const novels = JSON.parse(novelsStorage);
        const hasOutlineData = novels.some((item: any) => 
          item.isGeneratedOutline || item.outlineContent || item.rules
        );
        if (hasOutlineData) {
          console.error('检测到大纲数据仍在小说存储中，立即清理');
          const cleanedNovels = novels.filter((item: any) => 
            !item.isGeneratedOutline && !item.outlineContent && !item.rules
          );
          this.forceSave('novels', cleanedNovels);
        }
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
      // 先尝试在规则文件中查找
      const ruleFiles = this.getAllFiles();
      const ruleFileIndex = ruleFiles.findIndex(file => file.id === id);
      
      if (ruleFileIndex !== -1) {
        ruleFiles[ruleFileIndex].outlineContent = content;
        const success = this.forceSave(STORAGE_KEY, ruleFiles);
        if (!success) {
          console.error('更新规则文件大纲内容失败: 写入验证失败');
          return false;
        }
        console.log('更新规则文件大纲内容成功');
        return true;
      }

      // 再尝试在生成的大纲文本文件中查找
      const textFiles = this.getAllOutlineTextFiles();
      const textFileIndex = textFiles.findIndex(file => file.id === id);
      
      if (textFileIndex !== -1) {
        textFiles[textFileIndex].outlineContent = content;
        const success = this.forceSave(OUTLINE_TEXT_FILES_KEY, textFiles);
        if (!success) {
          console.error('更新生成大纲文本内容失败: 写入验证失败');
          return false;
        }
        console.log('更新生成大纲文本内容成功');
        return true;
      }

      console.error('文件不存在');
      return false;
    } catch (error) {
      console.error('更新大纲内容失败:', error);
      return false;
    }
  }

  /**
   * 删除大纲文件
   */
  static deleteFile(id: string): boolean {
    try {
      // 先尝试在规则文件中删除
      const ruleFiles = this.getAllFiles();
      const updatedRuleFiles = ruleFiles.filter(file => file.id !== id);
      
      if (updatedRuleFiles.length !== ruleFiles.length) {
        const success = this.forceSave(STORAGE_KEY, updatedRuleFiles);
        if (!success) {
          console.error('删除规则文件失败: 写入验证失败');
          return false;
        }
        console.log('删除规则文件成功');
        return true;
      }

      // 再尝试在生成的大纲文本文件中删除
      const textFiles = this.getAllOutlineTextFiles();
      const updatedTextFiles = textFiles.filter(file => file.id !== id);
      
      if (updatedTextFiles.length !== textFiles.length) {
        const success = this.forceSave(OUTLINE_TEXT_FILES_KEY, updatedTextFiles);
        if (!success) {
          console.error('删除生成大纲文本文件失败: 写入验证失败');
          return false;
        }
        console.log('删除生成大纲文本文件成功');
        return true;
      }

      console.error('文件不存在');
      return false;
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
      const success = this.forceSave(STORAGE_KEY, files);
      if (!success) {
        console.error('重命名文件失败: 写入验证失败');
        return false;
      }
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
      const success = this.forceSave(STORAGE_KEY, files);
      if (!success) {
        console.error('更新大纲文件规则失败: 写入验证失败');
        return false;
      }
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
      const success = this.forceSave(STORAGE_KEY, files);
      if (!success) {
        console.error('添加规则失败: 写入验证失败');
        return false;
      }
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
      const success = this.forceSave(STORAGE_KEY, files);
      if (!success) {
        console.error('更新规则失败: 写入验证失败');
        return false;
      }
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
      const success = this.forceSave(STORAGE_KEY, files);
      if (!success) {
        console.error('删除规则失败: 写入验证失败');
        return false;
      }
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
      const success = this.forceSave(GENERATED_OUTLINES_KEY, outlines);
      if (!success) {
        console.error('保存生成的大纲失败: 写入验证失败');
        return null;
      }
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
   * 获取文件详情 - 支持从两个存储位置查找
   */
  static getFileById(id: string): OutlineFile | null {
    try {
      // 先从规则文件中查找
      const ruleFiles = this.getAllFiles();
      let file = ruleFiles.find(file => file.id === id);
      
      if (file) {
        console.log('在规则文件中获取文件详情成功:', file.name);
        return file;
      }

      // 再从生成的大纲文本文件中查找
      const textFiles = this.getAllOutlineTextFiles();
      file = textFiles.find(file => file.id === id);
      
      if (file) {
        console.log('在生成大纲文本文件中获取文件详情成功:', file.name);
        return file;
      }

      console.log('文件不存在:', id);
      return null;
    } catch (error) {
      console.error('获取大纲文件详情失败:', error);
      return null;
    }
  }

  /**
   * 按照创建时间排序文件列表 - 合并两个存储的文件
   */
  static getSortedFiles(): OutlineFile[] {
    const ruleFiles = this.getAllFiles();
    const textFiles = this.getAllOutlineTextFiles();
    const allFiles = [...ruleFiles, ...textFiles];
    
    return allFiles.sort((a, b) => 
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
}
