
import { ImportedItem } from '../types';
import { Novel } from '@/contexts/NovelContext';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';

/**
 * Parse knowledge base content into structured entries
 */
export const parseKnowledgeBaseEntries = (knowledgeBaseContent: string) => {
  try {
    const lines = knowledgeBaseContent.split('\n');
    const entries = [];
    let currentEntry: any = {};

    for (const line of lines) {
      if (line.startsWith('## ')) {
        const axisParts = line.substring(3).split(':');
        if (axisParts.length >= 2) {
          currentEntry = {
            axis: axisParts[0].trim(),
            tag: axisParts.slice(1).join(':').trim(),
            explanation: '',
            examples: ''
          };
          entries.push(currentEntry);
        }
      } else if (line.startsWith('### 解释') && currentEntry) {
        currentEntry.inExplanation = true;
        currentEntry.inExamples = false;
      } else if (line.startsWith('### 示例') && currentEntry) {
        currentEntry.inExplanation = false;
        currentEntry.inExamples = true;
      } else if (currentEntry) {
        if (currentEntry.inExplanation) {
          currentEntry.explanation += line + '\n';
        } else if (currentEntry.inExamples) {
          currentEntry.examples += line + '\n';
        }
      }
    }

    return entries;
  } catch (error) {
    console.error('解析知识库内容失败:', error);
    return [];
  }
};

/**
 * Format imported content based on dialog type and selected items
 */
export const formatImportContent = (
  dialogType: 'novel' | 'knowledgeBase' | 'tagFiles',
  selectedItems: ImportedItem[],
  selectedNovelId: string | null,
  novels: Novel[],
  knowledgeBaseEntries: any[],
  tagDimensionsFiles: TagDimensionsFile[]
): string => {
  let importContent = '';

  if (dialogType === 'novel') {
    if (!selectedNovelId) return '';
    
    const selectedNovel = novels.find(n => n.id === selectedNovelId);
    if (!selectedNovel) return '';

    // 处理摘要
    if (selectedItems.some(item => item.id === "summary" && item.type === "summary")) {
      importContent += `# ${selectedNovel.title} 摘要\n\n${selectedNovel.summary || '暂无摘要'}\n\n`;
    }

    // 处理章节
    const selectedChapters = selectedItems
      .filter(item => item.type === "chapter")
      .map(item => selectedNovel.chapters.find(chapter => chapter.id === item.id))
      .filter(Boolean);

    selectedChapters.forEach((chapter, index) => {
      if (chapter) {
        importContent += `## 第${index + 1}章: ${chapter.title}\n\n${chapter.content || '无内容'}\n\n`;
      }
    });
  } else if (dialogType === 'knowledgeBase') {
    // 处理知识库内容
    const selectedKnowledgeItems = selectedItems.filter(item => item.type === "knowledge");
    
    selectedKnowledgeItems.forEach(item => {
      const index = parseInt(item.id.replace('kb-', ''));
      const entry = knowledgeBaseEntries[index];
      
      if (entry) {
        importContent += `## ${entry.axis}: ${entry.tag}\n\n`;
        importContent += `### 解释\n${entry.explanation}\n`;
        importContent += `### 示例\n${entry.examples}\n\n`;
      }
    });
  } else if (dialogType === 'tagFiles') {
    // 处理标签维度文件内容
    const selectedTagFileItems = selectedItems.filter(item => item.type === "tagFile");
    
    selectedTagFileItems.forEach(item => {
      const fileId = item.id.replace('tf-', '');
      const file = tagDimensionsFiles.find(f => f.id === fileId);
      
      if (file) {
        importContent += `# 标签维度: ${file.name}\n\n${file.content}\n\n`;
      }
    });
  }

  return importContent;
};

/**
 * Get dialog title based on dialog type
 */
export const getDialogTitle = (dialogType: 'novel' | 'knowledgeBase' | 'tagFiles'): string => {
  switch (dialogType) {
    case 'novel':
      return '从小说库导入';
    case 'knowledgeBase':
      return '从知识库导入';
    case 'tagFiles':
      return '从标签维度文件导入';
    default:
      return '导入内容';
  }
};
