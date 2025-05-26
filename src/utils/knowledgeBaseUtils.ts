
/**
 * Knowledge base utility functions
 */

/**
 * Formats knowledge base data for AI usage
 * @param data Knowledge base entries
 * @returns Formatted knowledge base content as string
 */
export const formatKnowledgeBaseForAI = (data: any[]): string => {
  if (!data || data.length === 0) return '';

  // 新的格式，与解析器兼容
  let formattedContent = '# 标签维度知识库\n\n';

  data.forEach(item => {
    // 使用解析器期望的格式：## 轴名称: 标签
    formattedContent += `## ${item.axis}: ${item.tag}\n\n`;
    
    if (item.explanation) {
      formattedContent += `### 解释\n${item.explanation}\n\n`;
    }
    
    if (item.examples) {
      formattedContent += `### 示例\n${item.examples}\n\n`;
    }
  });

  return formattedContent;
};

/**
 * Appends knowledge base content to existing tags context
 * @param existingContext Current tags context
 * @param knowledgeBaseContent Knowledge base content to append
 * @returns Updated tags context
 */
export const appendKnowledgeBaseToContext = (
  existingContext: string, 
  knowledgeBaseContent: string
): string => {
  // If there's no existing context, just use the knowledge base content
  if (!existingContext || existingContext.trim() === '') {
    return knowledgeBaseContent;
  }

  // If the knowledge base content is already in the context, don't append it again
  if (existingContext.includes('# 标签维度知识库')) {
    // Replace the existing knowledge base section with the new one
    const contextParts = existingContext.split('# 标签维度知识库');
    return contextParts[0].trim() + '\n\n' + knowledgeBaseContent;
  }

  // Otherwise, append the knowledge base content to the existing context
  return existingContext.trim() + '\n\n' + knowledgeBaseContent;
};

/**
 * Parse knowledge base content into entries for UI display
 * @param content Formatted knowledge base content
 * @returns Array of knowledge base entries
 */
export const parseKnowledgeBaseContent = (content: string) => {
  try {
    const lines = content.split('\n');
    const parsedEntries: any[] = [];
    let currentEntry: any = {};
    let currentSection = '';

    for (const line of lines) {
      if (line.startsWith('## ')) {
        // 保存前一个条目
        if (currentEntry.axis && currentEntry.tag) {
          parsedEntries.push({
            id: `kb-${parsedEntries.length}`,
            axis: currentEntry.axis,
            tag: currentEntry.tag,
            explanation: currentEntry.explanation || '',
            examples: currentEntry.examples || ''
          });
        }
        
        // 开始新条目
        const axisParts = line.substring(3).split(':');
        if (axisParts.length >= 2) {
          currentEntry = {
            axis: axisParts[0].trim(),
            tag: axisParts.slice(1).join(':').trim(),
            explanation: '',
            examples: ''
          };
        }
        currentSection = '';
      } else if (line.startsWith('### 解释')) {
        currentSection = 'explanation';
      } else if (line.startsWith('### 示例')) {
        currentSection = 'examples';
      } else if (currentEntry && line.trim()) {
        if (currentSection === 'explanation') {
          currentEntry.explanation = (currentEntry.explanation || '') + line + '\n';
        } else if (currentSection === 'examples') {
          currentEntry.examples = (currentEntry.examples || '') + line + '\n';
        }
      }
    }

    // 保存最后一个条目
    if (currentEntry.axis && currentEntry.tag) {
      parsedEntries.push({
        id: `kb-${parsedEntries.length}`,
        axis: currentEntry.axis,
        tag: currentEntry.tag,
        explanation: currentEntry.explanation || '',
        examples: currentEntry.examples || ''
      });
    }

    return parsedEntries;
  } catch (error) {
    console.error('解析知识库内容失败:', error);
    return [];
  }
};
