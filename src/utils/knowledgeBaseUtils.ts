
/**
 * Knowledge base utility functions
 */

/**
 * Formats knowledge base data into a markdown structure for AI consumption
 */
export const formatKnowledgeBaseForAI = (data: any[]): string => {
  // 按轴分组整理数据
  const axisDictionary: Record<string, any[]> = {};
  
  data.forEach(item => {
    if (!axisDictionary[item.axis]) {
      axisDictionary[item.axis] = [];
    }
    axisDictionary[item.axis].push(item);
  });
  
  // 构建格式化的文本
  let formattedText = '# 标签维度知识库\n\n';
  
  Object.entries(axisDictionary).forEach(([axis, items]) => {
    formattedText += `## ${axis}\n\n`;
    
    items.forEach(item => {
      formattedText += `### ${item.tag}\n`;
      
      if (item.explanation) {
        formattedText += `${item.explanation}\n\n`;
      }
      
      if (item.examples) {
        formattedText += `**示例**: ${item.examples}\n\n`;
      }
    });
    
    formattedText += '\n';
  });
  
  return formattedText;
};

/**
 * Appends knowledge base content to existing context without duplication
 */
export const appendKnowledgeBaseToContext = (existingContext: string, knowledgeBaseContent: string): string => {
  // 检查现有上下文是否已包含知识库内容（基于标题检查）
  if (existingContext.includes('# 标签维度知识库')) {
    // 如果已包含，则替换旧的知识库内容
    const beforeKnowledgeBase = existingContext.split('# 标签维度知识库')[0];
    const updatedContext = beforeKnowledgeBase.trim() + '\n\n' + knowledgeBaseContent;
    return updatedContext;
  } else {
    // 如果不包含，则添加到现有内容之后
    const updatedContext = existingContext
      ? existingContext.trim() + '\n\n' + knowledgeBaseContent
      : knowledgeBaseContent;
    
    return updatedContext;
  }
};
