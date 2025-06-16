
/**
 * Type definitions for AI settings
 */
export type AISettings = {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  outlinePrompt: string;
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
  outlineContext: string;
};

// 获取默认设置的函数，现在统一使用调试提示词系统
export const getDefaultSettings = (): AISettings => {
  // 尝试从localStorage获取调试提示词配置
  const debugPrompts = localStorage.getItem('debug-prompts');
  let promptConfigs: any[] = [];
  
  if (debugPrompts) {
    try {
      promptConfigs = JSON.parse(debugPrompts);
    } catch (e) {
      console.warn('解析调试提示词配置失败:', e);
    }
  }
  
  const getPromptById = (id: string) => {
    const prompt = promptConfigs.find(p => p.id === id);
    return prompt?.currentValue || prompt?.defaultValue || '';
  };

  return {
    tagsPrompt: getPromptById('tags-default-prompt'),
    writingPrompt: getPromptById('writing-system-prompt'),
    summaryPrompt: getPromptById('summary-default-prompt'),
    outlinePrompt: getPromptById('outline-default-prompt'),
    tagsContext: '',
    writingContext: '',
    summaryContext: '',
    outlineContext: '',
  };
};

// 保持向后兼容性
export const defaultSettings: AISettings = getDefaultSettings();
