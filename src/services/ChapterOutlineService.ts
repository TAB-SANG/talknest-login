import { ChapterOutlineFile, ChapterOutline } from "@/types/outline";

// 本地存储键名
const CHAPTER_OUTLINES_KEY = 'chapterOutlines';

// 最大文件数量
const MAX_FILES = 50;

/**
 * 章纲文件服务类
 */
export class ChapterOutlineService {
  /**
   * 获取所有章纲文件
   */
  static getAllFiles(): ChapterOutlineFile[] {
    try {
      const filesJson = localStorage.getItem(CHAPTER_OUTLINES_KEY);
      const files = filesJson ? JSON.parse(filesJson) : [];
      console.log('获取所有章纲文件:', files.length, '个');
      return files;
    } catch (error) {
      console.error('读取章纲文件失败:', error);
      return [];
    }
  }

  /**
   * 保存章纲文件
   */
  static saveFile(name: string, sourceOutlineId?: string, sourceOutlineName?: string): ChapterOutlineFile | null {
    try {
      console.log('开始保存章纲文件:', name);
      
      const files = this.getAllFiles();
      
      // 检查是否达到最大文件数量
      if (files.length >= MAX_FILES) {
        console.error('达到最大文件数量限制');
        return null;
      }

      const newFile: ChapterOutlineFile = {
        id: crypto.randomUUID(),
        name: name || `章纲文件-${files.length + 1}`,
        sourceOutlineId,
        sourceOutlineName,
        chapters: [],
        totalChapters: 0,
        currentBatch: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      files.push(newFile);
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log('保存章纲文件成功:', newFile.name, '文件ID:', newFile.id);
      return newFile;
    } catch (error) {
      console.error('保存章纲文件失败:', error);
      return null;
    }
  }

  /**
   * 添加章纲到文件
   */
  static addChaptersToFile(id: string, chapters: ChapterOutline[]): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        console.error('章纲文件不存在');
        return false;
      }

      files[fileIndex].chapters.push(...chapters);
      files[fileIndex].totalChapters = files[fileIndex].chapters.length;
      files[fileIndex].currentBatch = Math.ceil(files[fileIndex].totalChapters / 10);
      files[fileIndex].updatedAt = new Date().toISOString();
      
      // 生成文本内容
      files[fileIndex].textContent = this.generateTextContent(files[fileIndex]);
      
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log(`成功添加 ${chapters.length} 个章纲到文件`);
      return true;
    } catch (error) {
      console.error('添加章纲失败:', error);
      return false;
    }
  }

  /**
   * 生成文本内容
   */
  static generateTextContent(file: ChapterOutlineFile): string {
    let content = `章纲：${file.name}\n\n`;
    
    if (file.sourceOutlineName) {
      content += `来源大纲：${file.sourceOutlineName}\n\n`;
    }
    
    content += `总章数：${file.totalChapters}\n`;
    content += `生成时间：${new Date(file.createdAt).toLocaleString('zh-CN')}\n\n`;
    content += '=' .repeat(50) + '\n\n';
    
    file.chapters
      .sort((a, b) => a.chapterNumber - b.chapterNumber)
      .forEach((chapter) => {
        content += `第${chapter.chapterNumber}章 ${chapter.title}\n\n`;
        content += `${chapter.content}\n\n`;
        content += '-'.repeat(30) + '\n\n';
      });
    
    return content;
  }

  /**
   * 删除章纲文件
   */
  static deleteFile(id: string): boolean {
    try {
      const files = this.getAllFiles();
      const updatedFiles = files.filter(file => file.id !== id);
      
      if (updatedFiles.length !== files.length) {
        localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(updatedFiles));
        console.log('删除章纲文件成功');
        return true;
      }

      console.error('章纲文件不存在');
      return false;
    } catch (error) {
      console.error('删除章纲文件失败:', error);
      return false;
    }
  }

  /**
   * 重命名章纲文件
   */
  static renameFile(id: string, newName: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === id);
      
      if (fileIndex === -1) {
        console.error('章纲文件不存在');
        return false;
      }
      
      files[fileIndex].name = newName;
      files[fileIndex].updatedAt = new Date().toISOString();
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log('重命名章纲文件成功');
      return true;
    } catch (error) {
      console.error('重命名章纲文件失败:', error);
      return false;
    }
  }

  /**
   * 获取文件详情
   */
  static getFileById(id: string): ChapterOutlineFile | null {
    try {
      const files = this.getAllFiles();
      const file = files.find(file => file.id === id);
      
      if (file) {
        console.log('获取章纲文件详情成功:', file.name);
        return file;
      }

      console.log('章纲文件不存在:', id);
      return null;
    } catch (error) {
      console.error('获取章纲文件详情失败:', error);
      return null;
    }
  }

  /**
   * 更新章纲内容
   */
  static updateChapter(fileId: string, chapterId: string, updatedChapter: Partial<ChapterOutline>): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === fileId);
      
      if (fileIndex === -1) {
        console.error('章纲文件不存在');
        return false;
      }

      const chapterIndex = files[fileIndex].chapters.findIndex(ch => ch.id === chapterId);
      if (chapterIndex === -1) {
        console.error('章节不存在');
        return false;
      }

      files[fileIndex].chapters[chapterIndex] = {
        ...files[fileIndex].chapters[chapterIndex],
        ...updatedChapter
      };
      files[fileIndex].updatedAt = new Date().toISOString();
      
      // 更新文本内容
      files[fileIndex].textContent = this.generateTextContent(files[fileIndex]);
      
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log('更新章纲成功');
      return true;
    } catch (error) {
      console.error('更新章纲失败:', error);
      return false;
    }
  }

  /**
   * 更新文本内容
   */
  static updateTextContent(fileId: string, textContent: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === fileId);
      
      if (fileIndex === -1) {
        console.error('章纲文件不存在');
        return false;
      }

      files[fileIndex].textContent = textContent;
      files[fileIndex].updatedAt = new Date().toISOString();
      
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log('更新文本内容成功');
      return true;
    } catch (error) {
      console.error('更新文本内容失败:', error);
      return false;
    }
  }

  /**
   * 删除章节
   */
  static deleteChapter(fileId: string, chapterId: string): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === fileId);
      
      if (fileIndex === -1) {
        console.error('章纲文件不存在');
        return false;
      }

      files[fileIndex].chapters = files[fileIndex].chapters.filter(ch => ch.id !== chapterId);
      files[fileIndex].totalChapters = files[fileIndex].chapters.length;
      files[fileIndex].currentBatch = Math.ceil(files[fileIndex].totalChapters / 10);
      files[fileIndex].updatedAt = new Date().toISOString();
      
      // 更新文本内容
      files[fileIndex].textContent = this.generateTextContent(files[fileIndex]);
      
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log('删除章节成功');
      return true;
    } catch (error) {
      console.error('删除章节失败:', error);
      return false;
    }
  }

  /**
   * 按照创建时间排序文件列表
   */
  static getSortedFiles(): ChapterOutlineFile[] {
    const files = this.getAllFiles();
    return files.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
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
   * 更新整个文件
   */
  static updateFile(fileId: string, updatedFile: ChapterOutlineFile): boolean {
    try {
      const files = this.getAllFiles();
      const fileIndex = files.findIndex(file => file.id === fileId);
      
      if (fileIndex === -1) {
        console.error('章纲文件不存在');
        return false;
      }
      
      files[fileIndex] = {
        ...updatedFile,
        updatedAt: new Date().toISOString()
      };
      
      // 更新文本内容
      files[fileIndex].textContent = this.generateTextContent(files[fileIndex]);
      
      localStorage.setItem(CHAPTER_OUTLINES_KEY, JSON.stringify(files));
      console.log('更新章纲文件成功');
      return true;
    } catch (error) {
      console.error('更新章纲文件失败:', error);
      return false;
    }
  }
}