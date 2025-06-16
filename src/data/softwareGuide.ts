
/**
 * 软件操作指南数据库
 * 包含四个主要功能库的详细操作指南
 */

export interface GuideSection {
  id: string;
  title: string;
  description: string;
  steps: GuideStep[];
  tips?: string[];
  commonIssues?: CommonIssue[];
}

export interface GuideStep {
  step: number;
  title: string;
  description: string;
  action?: string;
  screenshot?: string;
}

export interface CommonIssue {
  problem: string;
  solution: string;
}

export const softwareGuide: Record<string, GuideSection> = {
  // 标签库（知识库）操作指南
  knowledgeBase: {
    id: 'knowledge-base',
    title: '标签库（知识库）操作指南',
    description: '学习如何创建、管理和使用标签维度系统',
    steps: [
      {
        step: 1,
        title: '访问知识库',
        description: '点击顶部导航栏的"知识库"按钮进入标签库页面',
        action: 'navigate_to_knowledge_base'
      },
      {
        step: 2,
        title: '生成标签维度',
        description: '点击"生成标签维度"按钮，输入作品类型和主题要求',
        action: 'generate_tags'
      },
      {
        step: 3,
        title: '编辑标签',
        description: '在生成的标签列表中，点击任意标签可以编辑轴、标签名和解释',
        action: 'edit_tag'
      },
      {
        step: 4,
        title: '保存到文件',
        description: '使用"保存到文件"功能将标签维度保存为本地文件',
        action: 'save_to_file'
      },
      {
        step: 5,
        title: '云端同步',
        description: '使用"上传到云端"功能将标签文件同步到云端存储',
        action: 'upload_to_cloud'
      }
    ],
    tips: [
      '标签维度采用"轴-标签-解释"的三层结构',
      '每个维度应该包含16-22个具体标签',
      '生成的标签会自动更新到设置库的标签上下文中',
      '可以通过搜索功能快速查找特定标签'
    ],
    commonIssues: [
      {
        problem: '标签生成失败或不符合要求',
        solution: '检查输入的作品类型是否清晰，尝试提供更详细的主题描述'
      },
      {
        problem: '无法保存标签文件',
        solution: '确保浏览器支持文件下载，检查是否有弹窗拦截'
      }
    ]
  },

  // 设置库操作指南
  settings: {
    id: 'settings',
    title: '设置库操作指南',
    description: '配置AI提示词和上下文环境的完整指南',
    steps: [
      {
        step: 1,
        title: '进入设置页面',
        description: '点击顶部导航栏的"设置库"按钮进入配置页面',
        action: 'navigate_to_settings'
      },
      {
        step: 2,
        title: '配置AI提示词',
        description: '在"AI前缀提示词"选项卡中配置四种AI的系统提示词',
        action: 'configure_prompts'
      },
      {
        step: 3,
        title: '设置上下文环境',
        description: '在"上下文环境"选项卡中导入相关知识作为AI的背景资料',
        action: 'set_context'
      },
      {
        step: 4,
        title: '调试提示词',
        description: '使用"调试提示词"功能实时修改和测试AI提示词',
        action: 'debug_prompts'
      },
      {
        step: 5,
        title: '云端同步设置',
        description: '将配置好的设置上传到云端，实现跨设备同步',
        action: 'sync_settings'
      }
    ],
    tips: [
      '标签维度AI会自动加载知识库内容作为上下文',
      '写作AI的提示词支持通过标签选择器进行可视化配置',
      '上下文环境可以导入小说内容、大纲规则等作为参考资料',
      '调试系统可以实时查看和修改所有提示词配置'
    ],
    commonIssues: [
      {
        problem: '设置保存失败',
        solution: '检查网络连接，确认已登录账户'
      },
      {
        problem: '提示词不生效',
        solution: '确认已点击保存按钮，尝试刷新页面重新加载设置'
      }
    ]
  },

  // 大纲库操作指南
  outlineLibrary: {
    id: 'outline-library',
    title: '大纲库操作指南',
    description: '创建规则和生成小说大纲的完整流程',
    steps: [
      {
        step: 1,
        title: '进入大纲库',
        description: '点击顶部导航栏的"大纲库"按钮进入大纲管理页面',
        action: 'navigate_to_outline'
      },
      {
        step: 2,
        title: '创建规则',
        description: '点击"添加规则"按钮，输入规则名称和具体内容',
        action: 'create_rule'
      },
      {
        step: 3,
        title: '选择规则',
        description: '勾选要使用的规则，可以同时选择多个规则组合使用',
        action: 'select_rules'
      },
      {
        step: 4,
        title: '生成大纲',
        description: '点击"生成大纲"按钮，AI会根据选中的规则创建详细大纲',
        action: 'generate_outline'
      },
      {
        step: 5,
        title: '保存和管理',
        description: '将生成的大纲保存为文件，支持本地存储和云端同步',
        action: 'save_outline'
      }
    ],
    tips: [
      '规则应该包含明确的要求和约束条件',
      '可以创建不同类型的规则（世界观、角色、情节等）',
      '支持导入现有的规则文件进行复用',
      '生成的大纲可以导出为多种格式'
    ],
    commonIssues: [
      {
        problem: '大纲生成质量不佳',
        solution: '检查规则是否足够详细，尝试添加更多具体要求'
      },
      {
        problem: '无法保存大纲文件',
        solution: '确认文件名有效，检查存储空间是否充足'
      }
    ]
  },

  // 小说创作操作指南
  novelCreation: {
    id: 'novel-creation',
    title: '小说创作操作指南',
    description: '使用AI进行小说写作的完整流程',
    steps: [
      {
        step: 1,
        title: '创建小说项目',
        description: '在小说库中点击"创建新小说"，设置小说标题和基本信息',
        action: 'create_novel'
      },
      {
        step: 2,
        title: '选择创作模式',
        description: '在AI对话页面选择"写作模式"或"聊天模式"',
        action: 'select_mode'
      },
      {
        step: 3,
        title: '开始AI写作',
        description: '输入写作要求，AI会根据最新章节和摘要生成新内容',
        action: 'start_writing'
      },
      {
        step: 4,
        title: '保存章节',
        description: '将AI生成的内容保存为新章节，支持编辑和修改',
        action: 'save_chapter'
      },
      {
        step: 5,
        title: '生成摘要',
        description: '使用摘要AI为小说生成章节摘要和整体概述',
        action: 'generate_summary'
      }
    ],
    tips: [
      '写作模式需要选择具体的小说项目',
      '聊天模式可以进行自由对话，不限制格式',
      'AI会自动考虑前文内容保持连贯性',
      '支持指定字数要求（如"写2000字"）',
      '可以通过润色AI优化生成的内容'
    ],
    commonIssues: [
      {
        problem: 'AI生成内容不连贯',
        solution: '确认摘要信息完整，检查最新章节内容是否正确'
      },
      {
        problem: '无法切换小说项目',
        solution: '前往小说库页面重新选择当前小说'
      }
    ]
  },

  // 云端操作指南
  cloudOperations: {
    id: 'cloud-operations',
    title: '云端操作指南',
    description: '文件上传、下载和同步的完整指南',
    steps: [
      {
        step: 1,
        title: '账户登录',
        description: '确保已登录账户，云端功能需要用户认证',
        action: 'login_account'
      },
      {
        step: 2,
        title: '上传文件',
        description: '在各个功能页面找到"上传到云端"按钮进行文件同步',
        action: 'upload_files'
      },
      {
        step: 3,
        title: '管理云端文件',
        description: '在云端文件页面查看、下载、删除和重命名文件',
        action: 'manage_cloud_files'
      },
      {
        step: 4,
        title: '下载加载',
        description: '选择云端文件下载到本地或直接加载到对应功能模块',
        action: 'download_files'
      },
      {
        step: 5,
        title: '同步状态',
        description: '查看文件同步状态，处理同步冲突和错误',
        action: 'sync_status'
      }
    ],
    tips: [
      '支持的文件类型：设置文件(.json)、大纲文件(.txt)、标签文件(.json)',
      '云端文件有版本控制，可以查看修改历史',
      '同步失败时会显示详细错误信息',
      '支持批量操作和自动同步'
    ],
    commonIssues: [
      {
        problem: '上传失败',
        solution: '检查网络连接和文件大小，确认登录状态'
      },
      {
        problem: '同步冲突',
        solution: '选择保留本地版本或云端版本，或手动合并内容'
      }
    ]
  },

  // 润色AI操作指南
  polishAI: {
    id: 'polish-ai',
    title: '润色AI操作指南',
    description: '使用AI优化和改进文本内容的指南',
    steps: [
      {
        step: 1,
        title: '进入润色页面',
        description: '点击顶部导航栏的"润色AI"按钮进入润色功能',
        action: 'navigate_to_polish'
      },
      {
        step: 2,
        title: '输入待润色内容',
        description: '在文本框中输入或粘贴需要优化的内容',
        action: 'input_content'
      },
      {
        step: 3,
        title: '选择润色方式',
        description: '使用快捷操作面板选择预设的润色类型，或自定义要求',
        action: 'select_polish_type'
      },
      {
        step: 4,
        title: '执行润色',
        description: '点击发送按钮，AI会根据要求对内容进行优化',
        action: 'execute_polish'
      },
      {
        step: 5,
        title: '应用结果',
        description: '查看润色结果，可以复制使用或继续优化',
        action: 'apply_result'
      }
    ],
    tips: [
      '支持多种润色类型：语言优化、情节增强、对话改进等',
      '可以自定义具体的润色要求',
      '支持批量润色和分段处理',
      '润色前后可以对比查看效果'
    ],
    commonIssues: [
      {
        problem: '润色效果不理想',
        solution: '尝试更具体的要求描述，或分段进行润色'
      },
      {
        problem: '润色速度慢',
        solution: '减少单次处理的文本量，检查网络连接'
      }
    ]
  }
};

/**
 * 根据当前页面路径获取相关的操作指南
 */
export function getRelevantGuide(pathname: string): GuideSection[] {
  const guides: GuideSection[] = [];
  
  if (pathname.includes('/knowledge')) {
    guides.push(softwareGuide.knowledgeBase);
  }
  if (pathname.includes('/settings')) {
    guides.push(softwareGuide.settings);
  }
  if (pathname.includes('/outline')) {
    guides.push(softwareGuide.outlineLibrary);
  }
  if (pathname.includes('/novel') || pathname.includes('/chat')) {
    guides.push(softwareGuide.novelCreation);
  }
  if (pathname.includes('/cloud')) {
    guides.push(softwareGuide.cloudOperations);
  }
  if (pathname.includes('/polish')) {
    guides.push(softwareGuide.polishAI);
  }
  
  // 如果没有匹配的页面，返回概览
  if (guides.length === 0) {
    guides.push(...Object.values(softwareGuide));
  }
  
  return guides;
}

/**
 * 搜索操作指南
 */
export function searchGuide(query: string): GuideSection[] {
  const results: GuideSection[] = [];
  const lowerQuery = query.toLowerCase();
  
  Object.values(softwareGuide).forEach(guide => {
    const matchesTitle = guide.title.toLowerCase().includes(lowerQuery);
    const matchesDescription = guide.description.toLowerCase().includes(lowerQuery);
    const matchesSteps = guide.steps.some(step => 
      step.title.toLowerCase().includes(lowerQuery) ||
      step.description.toLowerCase().includes(lowerQuery)
    );
    const matchesTips = guide.tips?.some(tip => 
      tip.toLowerCase().includes(lowerQuery)
    );
    
    if (matchesTitle || matchesDescription || matchesSteps || matchesTips) {
      results.push(guide);
    }
  });
  
  return results;
}

/**
 * 获取快速帮助建议
 */
export function getQuickHelp(pathname: string): string[] {
  const suggestions: string[] = [];
  
  if (pathname.includes('/knowledge')) {
    suggestions.push(
      '如何生成标签维度？',
      '如何编辑标签内容？',
      '如何保存标签到云端？',
      '标签维度的格式要求是什么？'
    );
  } else if (pathname.includes('/settings')) {
    suggestions.push(
      '如何配置AI提示词？',
      '如何设置上下文环境？',
      '如何使用调试提示词功能？',
      '如何同步设置到云端？'
    );
  } else if (pathname.includes('/outline')) {
    suggestions.push(
      '如何创建大纲规则？',
      '如何生成小说大纲？',
      '如何管理规则文件？',
      '大纲生成失败怎么办？'
    );
  } else if (pathname.includes('/novel') || pathname.includes('/chat')) {
    suggestions.push(
      '如何开始AI写作？',
      '写作模式和聊天模式的区别？',
      '如何保存AI生成的内容？',
      '如何提高AI写作质量？'
    );
  } else if (pathname.includes('/polish')) {
    suggestions.push(
      '如何使用润色AI？',
      '有哪些润色类型可选？',
      '如何自定义润色要求？',
      '润色效果不好怎么办？'
    );
  } else {
    suggestions.push(
      '软件有哪些主要功能？',
      '如何开始使用？',
      '如何上传文件到云端？',
      '遇到问题如何解决？'
    );
  }
  
  return suggestions;
}
