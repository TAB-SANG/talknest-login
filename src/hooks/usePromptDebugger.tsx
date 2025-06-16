
import { useState, useEffect } from 'react';

export interface PromptConfig {
  id: string;
  name: string;
  description: string;
  defaultValue: string;
  currentValue: string;
  location: string; // 代码位置信息
  category: 'writing' | 'chat' | 'tags' | 'summary' | 'outline';
}

export function usePromptDebugger() {
  const [prompts, setPrompts] = useState<PromptConfig[]>([]);

  useEffect(() => {
    // 从localStorage加载自定义提示词
    const savedPrompts = localStorage.getItem('debug-prompts');
    if (savedPrompts) {
      setPrompts(JSON.parse(savedPrompts));
    } else {
      // 初始化默认提示词配置
      setPrompts(getDefaultPrompts());
    }
  }, []);

  const getDefaultPrompts = (): PromptConfig[] => [
    {
      id: 'writing-system-prompt',
      name: '写作系统提示词',
      description: '小说写作AI的基础系统提示词',
      defaultValue: `你是一个富有创造力的小说写作助手。

重要指导原则：
1. 优先遵循用户的明确要求和指示
2. 如果用户要求特定长度，请努力达到该长度要求
3. 如果用户要求聊天或对话模式，请忽略小说格式要求
4. 保持内容的连贯性和质量

你的任务是根据用户提供的提示、故事摘要和最后一章的内容，创作出引人入胜的小说章节。
你的写作应该保持一致的风格和语调，并且与之前的内容自然衔接。
请注意，你需要继续故事的发展，而不是重写或总结已有的内容。
请创作出细节丰富、对话生动、情节引人入胜的章节内容。`,
      currentValue: '',
      location: 'supabase/functions/writing-ai/index.ts:generateSingleSegment',
      category: 'writing'
    },
    {
      id: 'chat-system-prompt',
      name: '聊天系统提示词',
      description: '聊天模式下的AI提示词',
      defaultValue: '你是一个友好的AI助手。请自然地与用户对话，回答问题，进行交流。不需要遵循任何特定格式，保持对话的自然性和趣味性。',
      currentValue: '',
      location: 'supabase/functions/writing-ai/index.ts:generateSingleSegment',
      category: 'chat'
    },
    {
      id: 'tags-default-prompt',
      name: '标签生成默认提示词',
      description: '标签维度生成的默认系统提示词',
      defaultValue: `你是一个专业的小说标签维度生成专家。请根据用户提供的作品类型和主题，生成16-22个结构化的标签维度。

每个标签维度必须包含以下三个部分，格式严格按照以下模式：
【序号、维度名称；核心要素；具体定义和规则（如适用，包含能量形式/体系/机制等；相关案例或参考作品）】

示例格式：
1、世界法则轴；能量体系；定义能量形式及流转规则（如灵气/魔力/科技能源；修真界的灵气吸收与经脉循环体系）
2、问题诊断轴；节奏拖沓；过多环境细节描写导致叙事节奏缓慢；《XX异闻录》、《山海经异闻》等作品参考）
3、角色塑造轴；主角成长；从废柴到强者的蜕变过程设计（包含挫折、顿悟、突破等关键节点；参考《斗破苍穹》等经典成长线）

要求：
- 每个维度都要有明确的序号、维度名称、核心要素
- 必须包含具体的定义、规则或实现方法
- 适当添加相关案例或参考作品
- 涵盖世界观、角色、情节、文笔、节奏等多个方面
- 内容要实用且具有指导性

请确保生成的标签维度专业、详细且实用。`,
      currentValue: '',
      location: 'src/hooks/settings/useSettingsDefaults.tsx',
      category: 'tags'
    },
    {
      id: 'summary-default-prompt',
      name: '摘要生成默认提示词',
      description: '小说摘要生成的默认提示词',
      defaultValue: '你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。',
      currentValue: '',
      location: 'src/hooks/settings/useSettingsDefaults.tsx',
      category: 'summary'
    },
    {
      id: 'outline-default-prompt',
      name: '大纲生成默认提示词',
      description: '小说大纲生成的默认提示词',
      defaultValue: '你是一个小说大纲专家。请根据上传的规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。',
      currentValue: '',
      location: 'src/hooks/settings/useSettingsDefaults.tsx',
      category: 'outline'
    }
  ];

  const updatePrompt = (id: string, newValue: string) => {
    const updatedPrompts = prompts.map(prompt => 
      prompt.id === id ? { ...prompt, currentValue: newValue } : prompt
    );
    setPrompts(updatedPrompts);
    localStorage.setItem('debug-prompts', JSON.stringify(updatedPrompts));
  };

  const resetPrompt = (id: string) => {
    const updatedPrompts = prompts.map(prompt => 
      prompt.id === id ? { ...prompt, currentValue: prompt.defaultValue } : prompt
    );
    setPrompts(updatedPrompts);
    localStorage.setItem('debug-prompts', JSON.stringify(updatedPrompts));
  };

  const getPromptById = (id: string): string => {
    const prompt = prompts.find(p => p.id === id);
    return prompt?.currentValue || prompt?.defaultValue || '';
  };

  const resetAllPrompts = () => {
    const resetPrompts = prompts.map(prompt => ({ 
      ...prompt, 
      currentValue: prompt.defaultValue 
    }));
    setPrompts(resetPrompts);
    localStorage.setItem('debug-prompts', JSON.stringify(resetPrompts));
  };

  return {
    prompts,
    updatePrompt,
    resetPrompt,
    getPromptById,
    resetAllPrompts
  };
}
