export interface FormatOptions {
  paragraphIndent: boolean;
  standardizePunctuation: boolean;
  formatDialogue: boolean;
  cleanSpacing: boolean;
  optimizeParagraphs: boolean;
}

export const defaultFormatOptions: FormatOptions = {
  paragraphIndent: true,
  standardizePunctuation: true,
  formatDialogue: true,
  cleanSpacing: true,
  optimizeParagraphs: true
};

/**
 * 小说文本一键排版核心引擎
 */
export class NovelFormatter {
  
  /**
   * 主要格式化函数
   */
  static formatText(content: string, options: FormatOptions = defaultFormatOptions): string {
    if (!content || content.trim() === '') {
      return content;
    }

    let formatted = content;

    // 1. 基础清理
    if (options.cleanSpacing) {
      formatted = this.cleanBasicSpacing(formatted);
    }

    // 2. 标点符号规范化
    if (options.standardizePunctuation) {
      formatted = this.standardizePunctuation(formatted);
    }

    // 3. 段落优化
    if (options.optimizeParagraphs) {
      formatted = this.optimizeParagraphs(formatted);
    }

    // 4. 对话格式处理
    if (options.formatDialogue) {
      formatted = this.formatDialogue(formatted);
    }

    // 5. 段落缩进
    if (options.paragraphIndent) {
      formatted = this.addParagraphIndent(formatted);
    }

    return formatted;
  }

  /**
   * 基础空格和换行清理
   */
  private static cleanBasicSpacing(content: string): string {
    return content
      // 清理行首行尾空格
      .replace(/^[ \t]+|[ \t]+$/gm, '')
      // 清理多余的空行（保留最多一个空行）
      .replace(/\n{3,}/g, '\n\n')
      // 清理中文字符间的多余空格
      .replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2')
      // 清理标点前的空格
      .replace(/\s+([，。；：！？""''）】》}])/g, '$1')
      // 清理标点后多余的空格（保留一个）
      .replace(/([，。；：！？""''（【《{])\s{2,}/g, '$1 ')
      // 清理段首空格
      .replace(/\n\s+/g, '\n');
  }

  /**
   * 标点符号规范化
   */
  private static standardizePunctuation(content: string): string {
    return content
      // 统一使用中文标点符号
      .replace(/,/g, '，')
      .replace(/\./g, '。')
      .replace(/;/g, '；')
      .replace(/:/g, '：')
      .replace(/!/g, '！')
      .replace(/\?/g, '？')
      // 统一引号为中文双引号
      .replace(/"/g, '"')
      .replace(/"/g, '"')
      .replace(/'/g, "'")
      .replace(/'/g, "'")
      // 统一括号
      .replace(/\(/g, '（')
      .replace(/\)/g, '）')
      // 统一破折号
      .replace(/--/g, '——')
      .replace(/-{3,}/g, '——');
  }

  /**
   * 段落优化
   */
  private static optimizeParagraphs(content: string): string {
    return content
      // 分割成段落
      .split('\n')
      .map(paragraph => paragraph.trim())
      .filter(paragraph => paragraph.length > 0)
      // 重新组合，确保段落间有适当间距
      .join('\n\n')
      // 处理对话段落的特殊情况
      .replace(/\n\n(".*?")\n\n/g, '\n\n$1\n\n');
  }

  /**
   * 对话格式处理
   */
  private static formatDialogue(content: string): string {
    const lines = content.split('\n');
    const formattedLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line === '') {
        formattedLines.push('');
        continue;
      }

      // 检测对话（以引号开头的段落）
      if (line.startsWith('"') || line.startsWith('"')) {
        // 确保对话单独成段
        if (formattedLines.length > 0 && formattedLines[formattedLines.length - 1] !== '') {
          formattedLines.push('');
        }
        formattedLines.push(line);
        
        // 对话后添加空行（如果下一行不是空行且不是对话）
        if (i + 1 < lines.length) {
          const nextLine = lines[i + 1].trim();
          if (nextLine !== '' && !nextLine.startsWith('"') && !nextLine.startsWith('"')) {
            formattedLines.push('');
          }
        }
      } else {
        formattedLines.push(line);
      }
    }

    return formattedLines.join('\n');
  }

  /**
   * 添加段落缩进
   */
  private static addParagraphIndent(content: string): string {
    return content
      .split('\n')
      .map(line => {
        const trimmed = line.trim();
        if (trimmed === '') {
          return '';
        }
        
        // 如果已经有缩进，先去掉
        const cleaned = trimmed.replace(/^[　\s]*/, '');
        
        // 添加两个全角空格缩进
        return '　　' + cleaned;
      })
      .join('\n');
  }

  /**
   * 检查引号配对
   */
  static checkQuotePairs(content: string): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];
    let openQuotes = 0;
    
    // 简单的引号配对检查
    for (let i = 0; i < content.length; i++) {
      const char = content[i];
      if (char === '"' || char === '"') {
        openQuotes++;
      } else if (char === '"' || char === '"') {
        openQuotes--;
        if (openQuotes < 0) {
          issues.push('发现多余的右引号');
          openQuotes = 0;
        }
      }
    }
    
    if (openQuotes > 0) {
      issues.push('存在未关闭的引号');
    }
    
    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * 获取格式化统计信息
   */
  static getFormatStats(original: string, formatted: string) {
    const originalLines = original.split('\n').filter(line => line.trim() !== '');
    const formattedLines = formatted.split('\n').filter(line => line.trim() !== '');
    
    return {
      originalLength: original.length,
      formattedLength: formatted.length,
      originalParagraphs: originalLines.length,
      formattedParagraphs: formattedLines.length,
      spacesSaved: original.length - formatted.length
    };
  }
}