
import { Json } from '@/integrations/supabase/types';

/**
 * 将任何类型安全地转换为字符串数组
 * @param value 任意值
 * @returns 字符串数组
 */
export const toStringArray = (value: any): string[] => {
  if (Array.isArray(value)) {
    return value.map(item => String(item));
  }
  return [];
};

/**
 * 将任何类型安全地转换为字符串
 * @param value 任意值
 * @returns 字符串
 */
export const toString = (value: any): string => {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value);
};

/**
 * 将对象转换成Markdown格式的字符串
 * @param obj 要转换的对象
 * @returns Markdown格式的字符串
 */
export const toMarkdown = (obj: any): string => {
  if (!obj) return '';
  
  let markdown = '';
  
  if (typeof obj === 'string') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => toMarkdown(item)).join('\n\n');
  }
  
  if (typeof obj === 'object') {
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      if (value !== null && value !== undefined) {
        if (typeof value === 'object') {
          markdown += `## ${key}\n\n${toMarkdown(value)}\n\n`;
        } else {
          markdown += `**${key}**: ${value}\n\n`;
        }
      }
    });
  }
  
  return markdown;
};

/**
 * 从Markdown字符串解析对象
 * @param markdown Markdown字符串
 * @returns 解析后的对象
 */
export const fromMarkdown = (markdown: string): any => {
  if (!markdown) return null;
  
  // 这里实现一个简单的解析，实际项目中可能需要更复杂的解析逻辑
  const result: Record<string, any> = {};
  
  // 匹配标题和内容
  const sections = markdown.split('## ');
  
  sections.forEach((section, index) => {
    if (index === 0 && !section.trim()) return;
    
    if (index === 0) {
      // 处理没有标题的第一部分
      result['content'] = section.trim();
    } else {
      // 处理有标题的部分
      const lines = section.split('\n');
      const title = lines[0].trim();
      const content = lines.slice(1).join('\n').trim();
      result[title] = content;
    }
  });
  
  return result;
};
