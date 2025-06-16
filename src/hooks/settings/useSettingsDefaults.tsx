
import { AISettings } from '@/types/settings';
import { usePromptDebugger } from '@/hooks/usePromptDebugger';

/**
 * Hook for managing default settings
 */
export function useSettingsDefaults(updateField: (field: keyof AISettings, value: string) => void) {
  const { getPromptById } = usePromptDebugger();
  
  // Reset setting to default
  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        const defaultTagsPrompt = getPromptById('tags-default-prompt') || `你是一个专业的小说标签维度生成专家。请根据用户提供的作品类型和主题，生成16-22个结构化的标签维度。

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

请确保生成的标签维度专业、详细且实用。`;
        updateField('tagsPrompt', defaultTagsPrompt);
        break;
      case 'writingPrompt':
        const defaultWritingPrompt = getPromptById('writing-system-prompt') || '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。';
        updateField('writingPrompt', defaultWritingPrompt);
        break;
      case 'summaryPrompt':
        const defaultSummaryPrompt = getPromptById('summary-default-prompt') || '你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。';
        updateField('summaryPrompt', defaultSummaryPrompt);
        break;
      case 'outlinePrompt':
        const defaultOutlinePrompt = getPromptById('outline-default-prompt') || '你是一个小说大纲专家。请根据上传的规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。';
        updateField('outlinePrompt', defaultOutlinePrompt);
        break;
      case 'tagsContext':
        updateField('tagsContext', '');
        break;
      case 'writingContext':
        updateField('writingContext', '');
        break;
      case 'summaryContext':
        updateField('summaryContext', '');
        break;
      case 'outlineContext':
        updateField('outlineContext', '');
        break;
      default:
        break;
    }
  };

  return {
    resetToDefault,
  };
}
