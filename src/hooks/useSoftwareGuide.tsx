
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { softwareGuide, getRelevantGuide, searchGuide, getQuickHelp, GuideSection } from '@/data/softwareGuide';

/**
 * 软件操作指南Hook
 * 提供软件使用帮助和指导功能
 */
export function useSoftwareGuide() {
  const location = useLocation();
  const [currentGuides, setCurrentGuides] = useState<GuideSection[]>([]);
  const [quickHelp, setQuickHelp] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<GuideSection[]>([]);
  const [isHelpMode, setIsHelpMode] = useState(false);

  // 根据当前页面更新相关指南
  useEffect(() => {
    const relevantGuides = getRelevantGuide(location.pathname);
    setCurrentGuides(relevantGuides);
    
    const quickSuggestions = getQuickHelp(location.pathname);
    setQuickHelp(quickSuggestions);
  }, [location.pathname]);

  // 搜索操作指南
  const searchOperationGuide = (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    const results = searchGuide(query);
    setSearchResults(results);
  };

  // 获取特定功能的操作指南
  const getGuideByFeature = (featureId: string): GuideSection | null => {
    return softwareGuide[featureId] || null;
  };

  // 生成帮助上下文（用于AI对话）
  const generateHelpContext = (userQuery?: string): string => {
    let context = `当前页面: ${location.pathname}\n\n`;
    
    // 添加当前页面相关的操作指南
    if (currentGuides.length > 0) {
      context += "当前页面相关功能:\n";
      currentGuides.forEach(guide => {
        context += `\n${guide.title}:\n`;
        context += `${guide.description}\n`;
        context += "主要步骤:\n";
        guide.steps.forEach(step => {
          context += `${step.step}. ${step.title}: ${step.description}\n`;
        });
        
        if (guide.tips && guide.tips.length > 0) {
          context += "\n使用技巧:\n";
          guide.tips.forEach(tip => {
            context += `- ${tip}\n`;
          });
        }
        
        if (guide.commonIssues && guide.commonIssues.length > 0) {
          context += "\n常见问题:\n";
          guide.commonIssues.forEach(issue => {
            context += `问题: ${issue.problem}\n`;
            context += `解决方案: ${issue.solution}\n`;
          });
        }
        context += "\n";
      });
    }
    
    // 如果有用户查询，添加搜索结果
    if (userQuery) {
      const searchResult = searchGuide(userQuery);
      if (searchResult.length > 0) {
        context += `\n搜索"${userQuery}"的相关指南:\n`;
        searchResult.forEach(guide => {
          context += `${guide.title}: ${guide.description}\n`;
        });
      }
    }
    
    // 添加快速帮助建议
    if (quickHelp.length > 0) {
      context += "\n当前页面常见问题:\n";
      quickHelp.forEach(help => {
        context += `- ${help}\n`;
      });
    }
    
    return context;
  };

  // 获取所有可用的操作指南
  const getAllGuides = (): GuideSection[] => {
    return Object.values(softwareGuide);
  };

  // 检测用户是否需要帮助
  const detectHelpNeeded = (userMessage: string): boolean => {
    const helpKeywords = [
      '怎么', '如何', '怎样', '不知道', '不会', '不懂',
      '帮助', '指导', '教程', '步骤', '操作',
      '怎么用', '怎么做', '怎么操作', '怎么设置',
      'help', 'how', 'guide', 'tutorial'
    ];
    
    return helpKeywords.some(keyword => 
      userMessage.toLowerCase().includes(keyword.toLowerCase())
    );
  };

  // 获取功能建议
  const getFeatureSuggestions = (userIntent: string): string[] => {
    const suggestions: string[] = [];
    
    if (userIntent.includes('写作') || userIntent.includes('小说')) {
      suggestions.push('尝试使用AI写作功能创建章节');
      suggestions.push('在设置库中配置写作AI的提示词');
      suggestions.push('使用润色AI优化文本内容');
    }
    
    if (userIntent.includes('标签') || userIntent.includes('维度')) {
      suggestions.push('在知识库中生成标签维度');
      suggestions.push('将标签维度导入到设置库的上下文中');
    }
    
    if (userIntent.includes('大纲') || userIntent.includes('规则')) {
      suggestions.push('在大纲库中创建规则');
      suggestions.push('使用AI生成详细的小说大纲');
    }
    
    if (userIntent.includes('云端') || userIntent.includes('同步')) {
      suggestions.push('将文件上传到云端进行备份');
      suggestions.push('在不同设备间同步设置和文件');
    }
    
    return suggestions;
  };

  return {
    // 状态
    currentGuides,
    quickHelp,
    searchResults,
    isHelpMode,
    setIsHelpMode,
    
    // 方法
    searchOperationGuide,
    getGuideByFeature,
    generateHelpContext,
    getAllGuides,
    detectHelpNeeded,
    getFeatureSuggestions,
    
    // 工具函数
    currentPath: location.pathname,
    hasRelevantGuides: currentGuides.length > 0
  };
}
