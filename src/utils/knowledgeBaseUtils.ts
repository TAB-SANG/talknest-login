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

  // Group data by axis
  const axisGroups: { [key: string]: any[] } = {};
  data.forEach(item => {
    if (!axisGroups[item.axis]) {
      axisGroups[item.axis] = [];
    }
    axisGroups[item.axis].push(item);
  });

  // Format each axis group
  let formattedContent = '# 标签维度知识库\n\n';

  Object.keys(axisGroups).forEach(axis => {
    formattedContent += `## ${axis}\n\n`;
    axisGroups[axis].forEach(item => {
      formattedContent += `### ${item.tag}\n`;
      formattedContent += `${item.explanation}\n\n`;
      if (item.examples) {
        formattedContent += `例子：${item.examples}\n\n`;
      }
    });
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
