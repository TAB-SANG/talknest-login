
import { OutlineRule } from '@/types/outline';

/**
 * 格式化本地文件导入内容
 */
export function formatLocalFileImport(fileName: string, content: string): string {
  return `# 从文件导入: ${fileName}\n\n${content}\n\n---\n导入时间: ${new Date().toLocaleString()}\n`;
}

/**
 * 格式化小说库导入内容 - 支持单独的摘要和章节数组
 */
export function formatNovelImport(
  novelTitle: string, 
  summary: string, 
  chapters: Array<{ novelTitle?: string; title: string; content: string }>,
  summaries?: Array<{ title: string; content: string }>
): string {
  let content = '# 从小说库导入的内容\n\n';
  
  // 处理摘要
  if (summaries && summaries.length > 0) {
    content += '## 小说摘要\n\n';
    summaries.forEach(summaryItem => {
      content += `### 《${summaryItem.title}》摘要\n\n${summaryItem.content}\n\n`;
    });
  } else if (summary && summary.trim()) {
    content += `## 《${novelTitle}》摘要\n\n${summary}\n\n`;
  }
  
  // 处理章节
  if (chapters && chapters.length > 0) {
    content += '## 小说章节内容\n\n';
    
    // 按小说分组章节
    const chaptersByNovel = chapters.reduce((acc, chapter) => {
      const key = chapter.novelTitle || novelTitle || '未知小说';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(chapter);
      return acc;
    }, {} as Record<string, typeof chapters>);
    
    Object.entries(chaptersByNovel).forEach(([title, novelChapters]) => {
      if (Object.keys(chaptersByNovel).length > 1) {
        content += `### 《${title}》\n\n`;
      }
      
      novelChapters.forEach((chapter, index) => {
        content += `#### ${chapter.title}\n\n${chapter.content}\n\n`;
      });
    });
  }
  
  content += `---\n导入时间: ${new Date().toLocaleString()}\n`;
  
  return content;
}

/**
 * 格式化知识库导入内容
 */
export function formatKnowledgeBaseImport(entries: Array<{ title: string; content: string }>): string {
  let content = '# 从知识库导入的内容\n\n';
  
  entries.forEach((entry, index) => {
    content += `## ${entry.title}\n\n${entry.content}\n\n`;
  });
  
  content += `---\n导入时间: ${new Date().toLocaleString()}\n`;
  
  return content;
}

/**
 * 格式化标签维度文件导入内容
 */
export function formatTagFileImport(files: Array<{ name: string; content: string }>): string {
  let content = '# 从标签维度文件导入的内容\n\n';
  
  files.forEach((file, index) => {
    content += `## ${file.name}\n\n${file.content}\n\n`;
  });
  
  content += `---\n导入时间: ${new Date().toLocaleString()}\n`;
  
  return content;
}

/**
 * 格式化大纲文件导入内容
 */
export function formatOutlineFileImport(files: Array<{ name: string; content?: string; outlineContent?: string }>): string {
  let content = '# 从大纲文件导入的内容\n\n';
  
  files.forEach((file, index) => {
    content += `## ${file.name}\n\n`;
    
    if (file.outlineContent) {
      content += `### 大纲内容\n\n${file.outlineContent}\n\n`;
    }
    
    if (file.content) {
      content += `### 文件内容\n\n${file.content}\n\n`;
    }
  });
  
  content += `---\n导入时间: ${new Date().toLocaleString()}\n`;
  
  return content;
}

/**
 * 格式化大纲规则导入内容
 */
export function formatOutlineRulesImport(rules: OutlineRule[]): string {
  let content = '# 从大纲规则库导入的内容\n\n';
  
  rules.forEach((rule, index) => {
    content += `## 规则 ${index + 1}\n\n`;
    
    // 安全地访问规则对象的属性
    const ruleObj = rule as any;
    
    // 遍历所有属性并安全地显示
    Object.keys(ruleObj).forEach(key => {
      const value = ruleObj[key];
      if (value && typeof value === 'string' && value.trim()) {
        const displayKey = key.charAt(0).toUpperCase() + key.slice(1);
        content += `**${displayKey}**: ${value}\n\n`;
      }
    });
    
    content += '---\n\n';
  });
  
  content += `导入时间: ${new Date().toLocaleString()}\n`;
  
  return content;
}

/**
 * 格式化章纲文件导入内容
 */
export function formatChapterOutlineFileImport(files: Array<{ name: string; textContent?: string; totalChapters: number; sourceOutlineName?: string }>): string {
  let content = '# 从章纲文件库导入的内容\n\n';
  
  files.forEach((file, index) => {
    content += `## ${file.name}\n\n`;
    
    if (file.sourceOutlineName) {
      content += `**来源大纲**: ${file.sourceOutlineName}\n\n`;
    }
    
    content += `**章节数量**: ${file.totalChapters}\n\n`;
    
    if (file.textContent) {
      content += `### 章纲内容\n\n${file.textContent}\n\n`;
    }
    
    content += '---\n\n';
  });
  
  content += `导入时间: ${new Date().toLocaleString()}\n`;
  
  return content;
}
