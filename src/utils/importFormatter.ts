
/**
 * 导入内容格式化工具
 * 为不同类型的导入内容生成统一的标题和结构
 */

export interface FormatOptions {
  importType: 'novel' | 'knowledge' | 'tagFile' | 'outlineFile' | 'localFile';
  sourceName?: string;
  fileName?: string;
  timestamp?: boolean;
}

/**
 * 生成格式化的导入标题
 */
export const generateImportTitle = (options: FormatOptions): string => {
  const { importType, sourceName, fileName, timestamp = true } = options;
  
  let title = '';
  
  switch (importType) {
    case 'novel':
      title = `# 【小说库导入】${sourceName || '未知小说'}`;
      break;
    case 'knowledge':
      title = `# 【知识库导入】标签维度内容`;
      break;
    case 'tagFile':
      title = `# 【标签维度文件】${fileName || '未命名文件'}`;
      break;
    case 'outlineFile':
      title = `# 【大纲文件】${fileName || '未命名文件'}`;
      break;
    case 'localFile':
      title = `# 【本地文件】${fileName || '未命名文件'}`;
      break;
    default:
      title = `# 【导入内容】${sourceName || fileName || '未知来源'}`;
  }
  
  if (timestamp) {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    title += ` - ${timeStr}`;
  }
  
  return title;
};

/**
 * 格式化小说库导入内容
 */
export const formatNovelImport = (
  novelTitle: string,
  summary?: string,
  chapters?: Array<{ title: string; content: string }>
): string => {
  let content = generateImportTitle({ importType: 'novel', sourceName: novelTitle });
  content += '\n\n---\n\n';
  
  // 添加来源说明
  content += `**导入来源：** 小说库 - 《${novelTitle}》\n\n`;
  
  // 添加摘要
  if (summary) {
    content += `## 小说摘要\n\n${summary}\n\n`;
  }
  
  // 添加章节内容
  if (chapters && chapters.length > 0) {
    content += `## 章节内容\n\n`;
    chapters.forEach((chapter, index) => {
      content += `### 第${index + 1}章：${chapter.title}\n\n`;
      content += `${chapter.content || '无内容'}\n\n`;
    });
  }
  
  content += '---\n\n*以上内容来自小说库，已按时间顺序整理*\n\n';
  
  return content;
};

/**
 * 格式化知识库导入内容
 */
export const formatKnowledgeBaseImport = (
  entries: Array<{ axis: string; tag: string; explanation?: string; examples?: string }>
): string => {
  let content = generateImportTitle({ importType: 'knowledge' });
  content += '\n\n---\n\n';
  
  // 添加来源说明
  content += `**导入来源：** 标签维度知识库\n`;
  content += `**条目数量：** ${entries.length} 个\n\n`;
  
  content += `## 标签维度详情\n\n`;
  
  entries.forEach((entry, index) => {
    content += `### ${index + 1}. ${entry.axis}：${entry.tag}\n\n`;
    
    if (entry.explanation && entry.explanation.trim()) {
      content += `**解释：** ${entry.explanation.trim()}\n\n`;
    }
    
    if (entry.examples && entry.examples.trim()) {
      content += `**示例：** ${entry.examples.trim()}\n\n`;
    }
    
    content += '---\n\n';
  });
  
  content += '*以上内容来自标签维度知识库，已分类整理*\n\n';
  
  return content;
};

/**
 * 格式化标签维度文件导入内容
 */
export const formatTagFileImport = (
  files: Array<{ name: string; content: string }>
): string => {
  if (files.length === 0) return '';
  
  let content = '';
  
  files.forEach((file, index) => {
    if (index > 0) content += '\n\n';
    
    content += generateImportTitle({ 
      importType: 'tagFile', 
      fileName: file.name 
    });
    content += '\n\n---\n\n';
    
    // 添加来源说明
    content += `**导入来源：** 标签维度文件\n`;
    content += `**文件名称：** ${file.name}\n\n`;
    
    content += `## 文件内容\n\n`;
    content += `${file.content}\n\n`;
    content += '---\n\n*以上内容来自标签维度文件*\n\n';
  });
  
  return content;
};

/**
 * 格式化大纲文件导入内容
 */
export const formatOutlineFileImport = (
  files: Array<{ name: string; content?: string; outlineContent?: string }>
): string => {
  if (files.length === 0) return '';
  
  let content = '';
  
  files.forEach((file, index) => {
    if (index > 0) content += '\n\n';
    
    content += generateImportTitle({ 
      importType: 'outlineFile', 
      fileName: file.name 
    });
    content += '\n\n---\n\n';
    
    // 添加来源说明
    content += `**导入来源：** 大纲文件库\n`;
    content += `**文件名称：** ${file.name}\n\n`;
    
    content += `## 大纲内容\n\n`;
    const fileContent = file.content || file.outlineContent || '无内容';
    content += `${fileContent}\n\n`;
    content += '---\n\n*以上内容来自大纲文件库*\n\n';
  });
  
  return content;
};

/**
 * 格式化本地文件导入内容
 */
export const formatLocalFileImport = (fileName: string, fileContent: string): string => {
  let content = generateImportTitle({ 
    importType: 'localFile', 
    fileName: fileName 
  });
  content += '\n\n---\n\n';
  
  // 添加来源说明
  content += `**导入来源：** 本地文件\n`;
  content += `**文件名称：** ${fileName}\n`;
  content += `**文件大小：** ${fileContent.length} 字符\n\n`;
  
  content += `## 文件内容\n\n`;
  content += `${fileContent}\n\n`;
  content += '---\n\n*以上内容来自本地文件导入*\n\n';
  
  return content;
};

/**
 * 格式化大纲规则导入内容
 */
export const formatOutlineRulesImport = (
  rules: Array<{
    rule_name: string;
    explanation: string;
    parameters: string[];
    purpose?: string;
    content?: string;
    chapter_cycle?: string;
    placement?: string;
    reader_attraction?: string;
    novel_types?: string;
  }>
): string => {
  let content = generateImportTitle({ importType: 'outlineFile', fileName: '大纲规则库' });
  content += '\n\n---\n\n';
  
  // 添加来源说明
  content += `**导入来源：** 大纲规则库\n`;
  content += `**规则数量：** ${rules.length} 条\n\n`;
  
  content += `## 大纲规则详情\n\n`;
  
  rules.forEach((rule, index) => {
    content += `### ${index + 1}. ${rule.rule_name}\n\n`;
    content += `**说明：** ${rule.explanation}\n\n`;
    content += `**参数：** ${rule.parameters.join(', ')}\n\n`;
    
    if (rule.purpose) {
      content += `**用处：** ${rule.purpose}\n\n`;
    }
    
    if (rule.content) {
      content += `**内容：** ${rule.content}\n\n`;
    }
    
    if (rule.chapter_cycle) {
      content += `**章节周期：** ${rule.chapter_cycle}\n\n`;
    }
    
    if (rule.placement) {
      content += `**放置位置：** ${rule.placement}\n\n`;
    }
    
    if (rule.reader_attraction) {
      content += `**如何吸引读者：** ${rule.reader_attraction}\n\n`;
    }
    
    if (rule.novel_types) {
      content += `**适用小说类型：** ${rule.novel_types}\n\n`;
    }
    
    content += '---\n\n';
  });
  
  content += '*以上规则来自大纲规则库，已分类整理*\n\n';
  
  return content;
};
