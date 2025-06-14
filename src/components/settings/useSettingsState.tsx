
import { useState, useEffect } from 'react';
import { AISettings } from '@/types/settings';
import { useSettings } from '@/contexts/SettingsContext';
import { toast } from 'sonner';

/**
 * Hook to manage settings state in the Settings page
 * @returns Settings state and functions
 */
export function useSettingsState() {
  const { 
    settings, 
    updateSettings, 
    isLoading, 
    isSaving, 
    saveSettings, 
    getSettings 
  } = useSettings();
  
  // Local state
  const [tagsPrompt, setTagsPrompt] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [summaryPrompt, setSummaryPrompt] = useState('');
  const [outlinePrompt, setOutlinePrompt] = useState('');
  
  const [tagsContext, setTagsContext] = useState('');
  const [writingContext, setWritingContext] = useState('');
  const [summaryContext, setSummaryContext] = useState('');
  const [outlineContext, setOutlineContext] = useState('');

  // 强制同步函数 - 确保本地状态与context状态完全一致
  const syncLocalStateWithSettings = (settingsData: AISettings) => {
    console.log('同步本地状态与设置数据:', settingsData);
    setTagsPrompt(settingsData.tagsPrompt || '');
    setWritingPrompt(settingsData.writingPrompt || '');
    setSummaryPrompt(settingsData.summaryPrompt || '');
    setOutlinePrompt(settingsData.outlinePrompt || '');
    setTagsContext(settingsData.tagsContext || '');
    setWritingContext(settingsData.writingContext || '');
    setSummaryContext(settingsData.summaryContext || '');
    setOutlineContext(settingsData.outlineContext || '');
  };
  
  // Load settings on mount
  useEffect(() => {
    const loadLatestSettings = async () => {
      try {
        const latestSettings = await getSettings();
        syncLocalStateWithSettings(latestSettings);
      } catch (error) {
        console.error('加载设置失败:', error);
        toast.error('加载设置失败');
      }
    };

    loadLatestSettings();
  }, [getSettings]);

  // Update local state when settings change - 关键修复点
  useEffect(() => {
    if (settings) {
      console.log('检测到settings变化，同步本地状态:', settings);
      syncLocalStateWithSettings(settings);
    }
  }, [settings]);

  // 优化保存设置逻辑 - 确保立即同步状态并强制更新UI
  const handleSaveSettings = async () => {
    try {
      // 合成当前可见本地所有 state
      const currentSettings = {
        tagsPrompt,
        writingPrompt,
        summaryPrompt,
        outlinePrompt,
        tagsContext,
        writingContext,
        summaryContext,
        outlineContext,
      };
      console.log('保存当前设置值:', currentSettings);

      // 立即更新context状态
      await updateSettings(currentSettings);

      // 保存到数据库
      await saveSettings();

      // 立即强制同步本地状态，确保页面显示最新内容
      syncLocalStateWithSettings(currentSettings);

      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  // 新增：全量加载云端设置的函数 - 确保使用当前设置作为基础
  const loadFullSettingsFromCloud = (cloudSettings: Partial<AISettings>) => {
    console.log('从云端加载全量设置:', cloudSettings);
    
    // 全量覆盖，确保云端的所有设置都被应用
    const mergedSettings = {
      tagsPrompt: cloudSettings.tagsPrompt || '',
      writingPrompt: cloudSettings.writingPrompt || '',
      summaryPrompt: cloudSettings.summaryPrompt || '',
      outlinePrompt: cloudSettings.outlinePrompt || '',
      tagsContext: cloudSettings.tagsContext || '',
      writingContext: cloudSettings.writingContext || '',
      summaryContext: cloudSettings.summaryContext || '',
      outlineContext: cloudSettings.outlineContext || '',
    };
    
    // 立即更新本地状态
    syncLocalStateWithSettings(mergedSettings);
    
    // 同时更新context，确保数据一致性
    updateSettings(mergedSettings);
    
    console.log('云端设置加载完成，合并后的设置:', mergedSettings);
  };

  // Reset setting to default
  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        const defaultTagsPrompt = `你是一个专业的小说标签维度生成专家。请根据用户提供的作品类型和主题，生成16-22个结构化的标签维度。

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
        setTagsPrompt(defaultTagsPrompt);
        break;
      case 'writingPrompt':
        const defaultWritingPrompt = '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。';
        setWritingPrompt(defaultWritingPrompt);
        break;
      case 'summaryPrompt':
        const defaultSummaryPrompt = '你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。';
        setSummaryPrompt(defaultSummaryPrompt);
        break;
      case 'outlinePrompt':
        const defaultOutlinePrompt = '你是一个小说大纲专家。请根据上传的规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。';
        setOutlinePrompt(defaultOutlinePrompt);
        break;
      case 'tagsContext':
        setTagsContext('');
        break;
      case 'writingContext':
        setWritingContext('');
        break;
      case 'summaryContext':
        setSummaryContext('');
        break;
      case 'outlineContext':
        setOutlineContext('');
        break;
      default:
        break;
    }
  };

  return {
    isLoading,
    isSaving,
    tagsPrompt,
    writingPrompt,
    summaryPrompt,
    outlinePrompt,
    tagsContext,
    writingContext,
    summaryContext,
    outlineContext,
    setTagsPrompt,
    setWritingPrompt,
    setSummaryPrompt,
    setOutlinePrompt,
    setTagsContext,
    setWritingContext,
    setSummaryContext,
    setOutlineContext,
    handleSaveSettings,
    resetToDefault,
    loadFullSettingsFromCloud
  };
}
