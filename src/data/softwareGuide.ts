
/**
 * 软件操作指南数据库
 * 基于实际代码功能的准确指南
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
  // 知识库操作指南（基于实际代码功能）
  knowledgeBase: {
    id: 'knowledge-base',
    title: '知识库操作指南',
    description: '创建和管理标签维度系统，为AI提供结构化知识',
    steps: [
      {
        step: 1,
        title: '进入知识库页面',
        description: '点击顶部导航栏的"知识库"按钮',
        action: 'navigate_to_knowledge_base'
      },
      {
        step: 2,
        title: '生成标签维度',
        description: '点击"生成标签维度"按钮，输入作品类型描述，AI会根据你的标签库生成标签，你放到设置库写作上下文，生成小说正文的时候嘎嘎准确',
        action: 'generate_tags'
      },
      {
        step: 3,
        title: '编辑标签内容',
        description: '在标签表格中直接编辑轴、标签名和解释字段',
        action: 'edit_tag'
      },
      {
        step: 4,
        title: '保存标签文件',
        description: '使用"保存到文件"按钮下载JSON格式的标签文件',
        action: 'save_to_file'
      },
      {
        step: 5,
        title: '云端同步',
        description: '使用云端同步功能将标签文件备份到云端',
        action: 'upload_to_cloud'
      }
    ],
    tips: [
      '标签维度采用"轴-标签-解释"三层结构',
      '生成的标签会自动更新到设置库的标签上下文',
      '支持手动添加、编辑和删除标签条目',
      '标签文件保存为JSON格式，便于导入导出'
    ],
    commonIssues: [
      {
        problem: 'AI生成标签失败',
        solution: '检查网络连接，确保输入描述清晰具体'
      },
      {
        problem: '标签编辑不生效',
        solution: '确保点击保存按钮，刷新页面重新加载'
      }
    ]
  },

  // 设置库操作指南
  settings: {
    id: 'settings',
    title: '设置库操作指南',
    description: '配置AI系统的提示词和上下文环境',
    steps: [
      {
        step: 1,
        title: '进入设置页面',
        description: '点击顶部导航栏的"设置库"按钮',
        action: 'navigate_to_settings'
      },
      {
        step: 2,
        title: '配置AI提示词',
        description: '在"AI前缀提示词"选项卡中配置四种AI：标签维度AI、写作AI、摘要AI、大纲AI',
        action: 'configure_prompts'
      },
      {
        step: 3,
        title: '设置上下文环境',
        description: '在"上下文环境"选项卡中为每种AI设置背景知识',
        action: 'set_context'
      },
      {
        step: 4,
        title: '使用调试功能',
        description: '在"调试提示词"选项卡中实时查看和修改提示词配置',
        action: 'debug_prompts'
      },
      {
        step: 5,
        title: '云端同步',
        description: '保存设置并同步到云端，实现跨设备使用',
        action: 'sync_settings'
      }
    ],
    tips: [
      '标签维度AI的上下文会自动包含知识库内容',
      '可以从小说内容、大纲文件等导入上下文',
      '调试系统显示所有AI的完整提示词配置',
      '设置变更会实时影响AI行为'
    ],
    commonIssues: [
      {
        problem: '设置保存失败',
        solution: '检查登录状态和网络连接'
      },
      {
        problem: '上下文导入失败',
        solution: '确认文件格式正确，文件大小不超过限制'
      }
    ]
  },

  // 大纲库操作指南
  outlineLibrary: {
    id: 'outline-library',
    title: '大纲库操作指南',
    description: '创建规则和生成小说大纲',
    steps: [
      {
        step: 1,
        title: '进入大纲库',
        description: '点击顶部导航栏的"大纲库"按钮',
        action: 'navigate_to_outline'
      },
      {
        step: 2,
        title: '创建大纲规则',
        description: '点击"添加规则"按钮，输入规则名称和具体要求',
        action: 'create_rule'
      },
      {
        step: 3,
        title: '选择使用规则',
        description: '在规则列表中勾选要使用的规则，支持多选',
        action: 'select_rules'
      },
      {
        step: 4,
        title: '生成大纲',
        description: '点击"生成大纲"按钮，AI根据选中规则创建大纲',
        action: 'generate_outline'
      },
      {
        step: 5,
        title: '保存大纲',
        description: '将生成的大纲保存为文件或上传到云端',
        action: 'save_outline'
      }
    ],
    tips: [
      '规则应该包含明确的结构要求和内容约束',
      '可以创建不同类型的规则组合使用',
      '大纲生成质量取决于规则的详细程度',
      '支持导入现有规则文件复用'
    ],
    commonIssues: [
      {
        problem: '大纲生成质量差',
        solution: '优化规则描述，增加更具体的要求'
      },
      {
        problem: '规则保存失败',
        solution: '检查规则名称是否重复，内容是否为空'
      }
    ]
  },

  // 小说创作操作指南
  novelCreation: {
    id: 'novel-creation',
    title: '小说创作操作指南',
    description: '使用AI进行小说创作的完整流程',
    steps: [
      {
        step: 1,
        title: '创建小说项目',
        description: '在小说库页面创建新小说，设置标题和基本信息',
        action: 'create_novel'
      },
      {
        step: 2,
        title: '选择创作模式',
        description: '在AI对话页面选择"写作模式"（需要选择小说）或"聊天模式"（自由对话）',
        action: 'select_mode'
      },
      {
        step: 3,
        title: 'AI写作对话',
        description: '输入写作要求，AI会根据当前小说内容和摘要生成新章节',
        action: 'start_writing'
      },
      {
        step: 4,
        title: '保存章节内容',
        description: '将AI生成的满意内容保存为新章节',
        action: 'save_chapter'
      },
      {
        step: 5,
        title: '管理小说内容',
        description: '在小说库中查看、编辑章节，生成摘要',
        action: 'manage_content'
      }
    ],
    tips: [
      '写作模式需要先在小说库选择当前小说',
      '聊天模式不受小说限制，可自由对话',
      'AI会考虑前文内容保持故事连贯性',
      '可以指定字数要求，如"写2000字的章节"',
      '支持帮助模式获取软件使用指导'
    ],
    commonIssues: [
      {
        problem: 'AI生成内容不连贯',
        solution: '确保小说摘要完整，检查前文内容是否正确'
      },
      {
        problem: '无法切换到写作模式',
        solution: '先在小说库页面选择当前小说'
      }
    ]
  },

  // 润色AI操作指南
  polishAI: {
    id: 'polish-ai',
    title: '润色AI操作指南',
    description: '使用AI优化和改进文本内容',
    steps: [
      {
        step: 1,
        title: '进入润色页面',
        description: '点击顶部导航栏的"润色AI"按钮',
        action: 'navigate_to_polish'
      },
      {
        step: 2,
        title: '输入待润色文本',
        description: '在文本框中输入或粘贴需要优化的内容',
        action: 'input_content'
      },
      {
        step: 3,
        title: '选择润色类型',
        description: '使用快捷操作面板选择预设润色类型或自定义要求',
        action: 'select_polish_type'
      },
      {
        step: 4,
        title: '执行润色',
        description: '发送润色请求，AI会返回优化后的内容',
        action: 'execute_polish'
      },
      {
        step: 5,
        title: '查看结果',
        description: '对比原文和润色结果，选择合适的版本使用',
        action: 'review_result'
      }
    ],
    tips: [
      '支持多种润色类型：语言优化、情节增强、对话改进等',
      '可以提供具体的润色要求和方向',
      '适合处理中等长度的文本段落',
      '润色结果可以复制使用或继续优化'
    ],
    commonIssues: [
      {
        problem: '润色效果不理想',
        solution: '提供更具体的润色要求，或分段处理长文本'
      },
      {
        problem: '润色请求失败',
        solution: '检查网络连接和文本长度，减少单次处理量'
      }
    ]
  },

  // 云端操作指南
  cloudOperations: {
    id: 'cloud-operations',
    title: '云端操作指南',
    description: '文件云端存储和同步功能',
    steps: [
      {
        step: 1,
        title: '登录账户',
        description: '确保已登录账户，云端功能需要身份认证',
        action: 'login_account'
      },
      {
        step: 2,
        title: '上传文件',
        description: '在各功能页面使用"上传到云端"按钮同步文件',
        action: 'upload_files'
      },
      {
        step: 3,
        title: '管理云端文件',
        description: '在云端文件页面查看、下载、重命名、删除文件',
        action: 'manage_cloud_files'
      },
      {
        step: 4,
        title: '下载到本地',
        description: '选择云端文件下载到本地或直接加载到功能模块',
        action: 'download_files'
      },
      {
        step: 5,
        title: '跨设备同步',
        description: '在不同设备间同步设置和文件数据',
        action: 'cross_device_sync'
      }
    ],
    tips: [
      '支持的文件类型：设置文件(.json)、大纲文件(.txt)、标签文件(.json)',
      '文件上传前会自动压缩和格式化',
      '云端文件有大小限制，大文件需要分段处理',
      '删除操作不可恢复，请谨慎操作'
    ],
    commonIssues: [
      {
        problem: '文件上传失败',
        solution: '检查网络连接、文件大小和格式，确认登录状态'
      },
      {
        problem: '文件下载失败',
        solution: '检查网络连接，确认文件仍存在于云端'
      }
    ]
  },

  // 帮助系统指南
  helpSystem: {
    id: 'help-system',
    title: '帮助系统使用指南',
    description: '获取软件使用帮助和指导',
    steps: [
      {
        step: 1,
        title: '启用帮助模式',
        description: '在AI对话页面点击"帮助模式"切换按钮',
        action: 'enable_help_mode'
      },
      {
        step: 2,
        title: '查看快速帮助',
        description: '查看当前页面相关的快速帮助建议',
        action: 'view_quick_help'
      },
      {
        step: 3,
        title: '提问求助',
        description: '直接输入使用问题，AI会提供具体操作指导',
        action: 'ask_question'
      },
      {
        step: 4,
        title: '按需指导',
        description: 'AI会根据当前页面和操作上下文提供相关建议',
        action: 'contextual_guidance'
      }
    ],
    tips: [
      '帮助模式专门处理软件使用问题',
      '会根据当前页面提供相关操作指南',
      '支持自然语言提问，如"怎么生成标签"',
      '可以获得具体的操作步骤和注意事项'
    ],
    commonIssues: [
      {
        problem: '帮助回答不准确',
        solution: '提供更具体的问题描述和使用场景'
      },
      {
        problem: '找不到相关帮助',
        solution: '尝试换个问法或查看软件操作指南'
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
    guides.push(softwareGuide.helpSystem);
  }
  if (pathname.includes('/cloud')) {
    guides.push(softwareGuide.cloudOperations);
  }
  if (pathname.includes('/polish')) {
    guides.push(softwareGuide.polishAI);
  }
  
  // 如果没有匹配的页面，返回核心功能指南
  if (guides.length === 0) {
    guides.push(
      softwareGuide.knowledgeBase,
      softwareGuide.settings,
      softwareGuide.novelCreation,
      softwareGuide.helpSystem
    );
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
 * 获取快速帮助建议（基于实际功能）
 */
export function getQuickHelp(pathname: string): string[] {
  const suggestions: string[] = [];
  
  if (pathname.includes('/knowledge')) {
    suggestions.push(
      '如何生成标签维度？',
      '如何编辑标签内容？',
      '如何保存标签到云端？',
      '标签维度的格式是什么？'
    );
  } else if (pathname.includes('/settings')) {
    suggestions.push(
      '如何配置AI提示词？',
      '如何设置上下文环境？',
      '如何使用调试功能？',
      '如何导入外部内容到上下文？'
    );
  } else if (pathname.includes('/outline')) {
    suggestions.push(
      '如何创建大纲规则？',
      '如何生成小说大纲？',
      '如何管理规则文件？',
      '为什么大纲生成质量不好？'
    );
  } else if (pathname.includes('/novel') || pathname.includes('/chat')) {
    suggestions.push(
      '如何开始AI写作？',
      '写作模式和聊天模式有什么区别？',
      '如何保存AI生成的内容？',
      '如何提高AI写作质量？',
      '如何使用帮助模式？'
    );
  } else if (pathname.includes('/polish')) {
    suggestions.push(
      '如何使用润色AI？',
      '有哪些润色类型可选？',
      '如何提供润色要求？',
      '润色效果不好怎么办？'
    );
  } else if (pathname.includes('/cloud')) {
    suggestions.push(
      '如何上传文件到云端？',
      '如何下载云端文件？',
      '支持哪些文件格式？',
      '文件上传失败怎么办？'
    );
  } else {
    suggestions.push(
      '软件有哪些主要功能？',
      '如何开始使用？',
      '如何创建第一个小说项目？',
      '各个功能模块的作用是什么？'
    );
  }
  
  return suggestions;
}
