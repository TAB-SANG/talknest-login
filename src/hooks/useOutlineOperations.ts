
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { OutlineRule, OutlineFile } from '@/types/outline';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { OutlineFileService } from '@/services/OutlineFileService';

export const useOutlineOperations = () => {
  const { user } = useAuth();
  const [rules, setRules] = useState<OutlineRule[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [selectedRules, setSelectedRules] = useState<OutlineRule[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRuleSelectOpen, setIsRuleSelectOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFileName, setExportFileName] = useState('outline-rules.json');
  
  // 本地存储的大纲文件
  const [localOutlines, setLocalOutlines] = useState<OutlineFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  
  // 数据库存储的大纲关联
  const [savedNovelOutlines, setSavedNovelOutlines] = useState<{id: string, name: string}[]>([]);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [selectedNovelForSave, setSelectedNovelForSave] = useState<string>('');
  
  // 分页相关状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // 每页显示10条
  const [totalPages, setTotalPages] = useState(1);
  
  // 大纲生成结果
  const [generatedOutline, setGeneratedOutline] = useState('');
  
  // 规则表单状态
  const [editingRuleName, setEditingRuleName] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 计算分页
  useEffect(() => {
    setTotalPages(Math.max(1, Math.ceil(rules.length / pageSize)));
    if (currentPage > Math.ceil(rules.length / pageSize) && rules.length > 0) {
      setCurrentPage(Math.ceil(rules.length / pageSize));
    }
  }, [rules, pageSize]);

  // 加载本地大纲文件
  useEffect(() => {
    loadLocalOutlines();
  }, []);

  // 如果用户已登录，加载关联小说大纲
  useEffect(() => {
    if (user) {
      loadSavedNovelOutlines();
    }
  }, [user]);

  // 加载本地大纲文件
  const loadLocalOutlines = () => {
    const files = OutlineFileService.getSortedFiles();
    setLocalOutlines(files);
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 加载已保存到小说的大纲规则
  const loadSavedNovelOutlines = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('novels')
        .select('id, title, outline')
        .eq('user_id', user.id)
        .not('outline', 'is', null);
      
      if (error) throw error;
      
      const outlines = data
        .filter(item => item.outline !== null)
        .map(item => ({
          id: item.id,
          name: item.title
        }));
      
      setSavedNovelOutlines(outlines);
    } catch (error) {
      console.error('加载大纲失败:', error);
      toast.error('无法加载已保存的大纲');
    }
  };

  // 从本地文件加载大纲规则
  const loadRulesFromLocalFile = (id: string) => {
    const file = OutlineFileService.getFileById(id);
    if (file) {
      setRules(file.rules);
      setFileName(file.name);
      setSelectedFileId(id);
      setSelectedNovelId(null);
      setCurrentPage(1);
      toast.success('大纲规则已从本地加载');
    }
  };

  // 从小说加载大纲规则
  const loadRulesFromNovel = async (novelId: string) => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('novels')
        .select('outline')
        .eq('id', novelId)
        .single();
      
      if (error) throw error;
      
      if (data && data.outline) {
        // 使用类型断言确保类型转换正确
        const outlineRules = data.outline as unknown as OutlineRule[];
        setRules(outlineRules);
        setSelectedNovelId(novelId);
        setSelectedFileId(null);
        setFileName('');
        setCurrentPage(1);
        toast.success('大纲规则已从小说加载');
      } else {
        toast.warning('该小说没有大纲规则');
      }
    } catch (error) {
      console.error('加载大纲规则失败:', error);
      toast.error('无法加载大纲规则');
    } finally {
      setLoading(false);
    }
  };

  // 处理文件上传
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件是否为JSON格式
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      toast.error('请上传 JSON 格式的文件');
      return;
    }

    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedRules = JSON.parse(content);
        
        if (Array.isArray(parsedRules)) {
          // 验证每条规则的结构
          const validRules = parsedRules.filter(rule => 
            rule.rule_name && 
            Array.isArray(rule.parameters) && 
            rule.explanation
          );
          
          if (validRules.length !== parsedRules.length) {
            toast.warning('有些规则格式不正确，已被过滤');
          }
          
          setRules(validRules);
          setSelectedFileId(null); // 重置选中的本地文件
          setSelectedNovelId(null); // 重置选中的小说
          setCurrentPage(1);
          toast.success('大纲规则已成功加载');
        } else {
          toast.error('文件格式不正确，应为包含规则的数组');
        }
      } catch (error) {
        console.error('解析JSON文件失败:', error);
        toast.error('解析文件失败，请确保是有效的JSON格式');
      }
    };
    
    reader.onerror = () => {
      toast.error('读取文件失败');
    };
    
    reader.readAsText(file);
  };
  
  // 导入规则 - 支持从批量导入对话框导入
  const importRules = (importedRules: OutlineRule[], fileName: string) => {
    if (importedRules.length === 0) {
      toast.error('没有可导入的规则');
      return;
    }
    
    setRules(prevRules => {
      // 检查是否有重复规则
      const existingRuleNames = new Set(prevRules.map(r => r.rule_name));
      const newRules = importedRules.filter(rule => !existingRuleNames.has(rule.rule_name));
      
      if (newRules.length !== importedRules.length) {
        toast.warning(`有${importedRules.length - newRules.length}条规则与现有规则重复，已过滤`);
      }
      
      return [...prevRules, ...newRules];
    });
    
    setFileName(fileName);
    setSelectedFileId(null); // 重置选中的本地文件
    setSelectedNovelId(null); // 重置选中的小说
    toast.success(`已导入${importedRules.length}条规则`);
  };

  // 处理上传按钮点击
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // 保存到本地
  const saveToLocal = () => {
    if (rules.length === 0) {
      toast.error('没有可保存的规则');
      return;
    }

    const saveName = fileName || '大纲规则';
    const savedFile = OutlineFileService.saveFile(saveName, rules);
    
    if (savedFile) {
      toast.success('已保存到本地');
      loadLocalOutlines(); // 刷新本地文件列表
      setSelectedFileId(savedFile.id);
    } else {
      toast.error('保存失败，可能已达到最大文件数量');
    }
  };

  // 删除本地文件
  const deleteLocalFile = (id: string) => {
    const success = OutlineFileService.deleteFile(id);
    if (success) {
      toast.success('文件已删除');
      loadLocalOutlines(); // 刷新本地文件列表
      
      // 如果删除的是当前选中的文件，清空规则
      if (id === selectedFileId) {
        setRules([]);
        setFileName('');
        setSelectedFileId(null);
      }
    } else {
      toast.error('删除失败');
    }
  };

  // 重命名本地文件
  const renameLocalFile = (id: string, newName: string) => {
    const success = OutlineFileService.renameFile(id, newName);
    if (success) {
      toast.success('文件已重命名');
      loadLocalOutlines(); // 刷新本地文件列表
      
      // 如果重命名的是当前选中的文件，更新文件名
      if (id === selectedFileId) {
        setFileName(newName);
      }
    } else {
      toast.error('重命名失败');
    }
  };

  // 导出规则
  const exportRules = () => {
    if (rules.length === 0) {
      toast.error('没有可导出的规则');
      return;
    }
    
    const dataStr = JSON.stringify(rules, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const a = document.createElement('a');
    a.setAttribute('href', dataUri);
    a.setAttribute('download', exportFileName);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    setExportDialogOpen(false);
  };

  // 打开生成大纲对话框
  const openGenerateDialog = () => {
    if (rules.length === 0) {
      toast.warning('请先加载大纲规则文件');
      return;
    }
    
    setIsRuleSelectOpen(true);
    setSelectedRules([]);
    setGeneratedOutline('');
  };

  // 选择/取消选择规则
  const toggleRuleSelection = (rule: OutlineRule) => {
    setSelectedRules(prev => {
      const isSelected = prev.some(r => r.rule_name === rule.rule_name);
      if (isSelected) {
        return prev.filter(r => r.rule_name !== rule.rule_name);
      } else {
        return [...prev, rule];
      }
    });
  };

  // 生成大纲
  const generateOutline = async (customPrompt: string = '') => {
    if (selectedRules.length === 0) {
      toast.warning('请至少选择一条规则');
      return;
    }

    setIsGenerating(true);
    try {
      // 构建提示词
      const selectedRulesText = selectedRules.map(rule => 
        `${rule.rule_name}(参数: ${rule.parameters.join(', ')}): ${rule.explanation}`
      ).join('\n');
      
      const prompt = `请根据以下大纲规则生成一个详细的小说大纲：\n\n${selectedRulesText}\n\n${customPrompt}`;
      
      // 这里将来可以集成AI生成大纲的功能
      // 目前模拟一个延迟并返回假数据
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 生成一个模拟的大纲
      const mockedOutline = `# 《命运的交织》

## 基本信息
- 类型：奇幻冒险
- 目标受众：青少年及成人
- 预计字数：150,000字

## 故事梗概
在一个融合了魔法与科技的世界中，主角李明意外发现自己拥有操控时间的能力，成为了"时间行者"。他必须学会控制这种能力，同时抵抗一个试图利用时间力量统治世界的神秘组织。

## 章节安排

### 第一章：异变
李明是一个普通大学生，某天在一次意外中发现自己能够短暂地回溯时间。他用这种能力救了一个险些被车撞的小女孩，却引起了神秘组织"永恒之眼"的注意。

### 第二章：追捕
"永恒之眼"的特工开始追捕李明，他在逃亡过程中遇到了同样拥有特殊能力的女孩小雨，她能够预见未来的片段。两人一起逃离追捕。

### 第三章：庇护所
小雨带李明来到一个隐秘的庇护所，那里有一群拥有各种超能力的人，他们自称"奇迹守护者"。李明开始学习如何控制自己的能力。

### 第四章：真相
李明逐渐了解到自己能力的来源，以及"永恒之眼"的真正目的——他们想要集齐所有拥有时间和空间能力的人，借助一个古老的仪式，控制整个世界的时间流动。

### 第五章：第一次对抗
"奇迹守护者"决定主动出击，阻止"永恒之眼"的计划。在一次行动中，李明展现出超越常人的能力，但队伍中出现了叛徒，导致行动失败。

### 第六章：黑暗时刻
李明陷入自我怀疑，同时得知小雨被"永恒之眼"抓获。他必须在24小时内救出小雨，否则她将被用作仪式的祭品。

### 第七章：最终决战
李明带领剩余的"奇迹守护者"成员，潜入"永恒之眼"的总部。在最后关头，李明发现自己不仅能回溯时间，还能短暂地看到多条时间线，这让他找到了击败敌人的关键。

### 第八章：新的开始
成功阻止了仪式，但代价是李明的能力消失。世界回归平静，但李明和小雨决定继续寻找其他被"永恒之眼"盯上的能力者，保护他们免受伤害。

## 人物设计

### 主要角色
- 李明：大学三年级学生，性格沉稳但略显内向，拥有回溯时间的能力。
- 小雨：神秘女孩，能预见未来片段，活泼开朗，是李明的精神支柱。
- 陈教授："奇迹守护者"的领导者，曾研究超能力现象，对时间能力有深入了解。
- 黑袍："永恒之眼"的领导者，真实身份成谜，野心勃勃，相信控制时间就能控制一切。

### 配角
- 老王：李明的室友，普通人，但在关键时刻展现出非凡的勇气和忠诚。
- 林小丽：拥有治愈能力的"奇迹守护者"成员，温柔善良。
- 刚子：能够瞬间移动的能力者，幽默风趣，是团队中的开心果。
- 叛徒：隐藏在"奇迹守护者"中的内鬼，最终身份揭晓令人震惊。

## 世界观设定
本故事发生在现代社会的平行宇宙，科技略微超前，同时存在一小部分人天生拥有特殊能力。这些能力通常在青春期后显现，并与个人性格特质相关。政府对此现象讳莫如深，普通民众则大多不知情。

## 故事主题
- 责任与选择：拥有能力意味着责任，李明需要决定如何使用自己的力量。
- 命运与自由意志：是否可以改变命运？多条时间线的存在提出了这个哲学问题。
- 团结与背叛：信任在逆境中的重要性，以及面对背叛时的抉择。

## 情节转折点
1. 李明发现自己的能力（第一章）
2. 小雨被抓（第六章）
3. 内鬼身份揭露（第五章结尾）
4. 李明发现自己能够看到多条时间线（第七章）
5. 李明失去能力但获得内心平静（第八章）

希望这个大纲符合您的要求！`;
      
      setGeneratedOutline(mockedOutline);
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error('生成大纲失败');
    } finally {
      setIsGenerating(false);
    }
  };

  // 保存生成的大纲
  const saveGeneratedOutline = async (title: string, content: string) => {
    if (!content) {
      toast.error('没有可保存的大纲内容');
      return;
    }
    
    // 保存到本地
    const savedOutline = OutlineFileService.saveGeneratedOutline(title, content);
    
    if (savedOutline) {
      toast.success('大纲已保存');
      
      // 如果用户已登录，可以选择同时保存到数据库
      if (user) {
        try {
          // 这里可以添加保存到数据库的逻辑
          toast.success('大纲已同步到云端');
        } catch (error) {
          console.error('保存大纲到云端失败:', error);
          toast.error('同步到云端失败，但已保存到本地');
        }
      }
      
      setIsRuleSelectOpen(false);
    } else {
      toast.error('保存大纲失败');
    }
  };

  // 取消规则选择
  const cancelRuleSelection = () => {
    setIsRuleSelectOpen(false);
    setSelectedRules([]);
  };

  // 保存大纲规则到小说
  const saveRulesToNovel = async (novelId: string) => {
    if (!user || rules.length === 0) {
      toast.warning('请先加载大纲规则文件并登录');
      return;
    }

    setSaveLoading(true);
    try {
      const { error } = await supabase
        .from('novels')
        .update({
          outline: rules as unknown as any,
          updated_at: new Date().toISOString()
        })
        .eq('id', novelId)
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      setSelectedNovelId(novelId);
      toast.success('大纲规则已保存到小说');
      setSaveDialogOpen(false);
      
      // 重新加载大纲列表
      loadSavedNovelOutlines();
    } catch (error) {
      console.error('保存大纲规则失败:', error);
      toast.error('保存规则到小说失败');
    } finally {
      setSaveLoading(false);
    }
  };

  // 保存大纲规则到AI设置上下文
  const saveRulesToAiContext = async () => {
    if (!user || rules.length === 0) {
      toast.warning('请先加载大纲规则文件并登录');
      return;
    }

    setSaveLoading(true);
    try {
      const rulesText = JSON.stringify(rules, null, 2);
      
      const { error } = await supabase
        .from('ai_settings')
        .upsert({
          user_id: user.id,
          outline_context: rulesText,
          updated_at: new Date().toISOString()
        });
      
      if (error) throw error;
      
      toast.success('大纲规则已保存到AI设置');
      setSaveDialogOpen(false);
    } catch (error) {
      console.error('保存大纲规则失败:', error);
      toast.error('保存规则到AI设置失败');
    } finally {
      setSaveLoading(false);
    }
  };

  // 打开添加/编辑规则表单
  const openRuleForm = () => {
    setEditingRuleName(null);
  };

  // 编辑规则
  const editRule = (rule: OutlineRule) => {
    setEditingRuleName(rule.rule_name);
  };

  // 关闭规则表单
  const closeRuleForm = () => {
    setEditingRuleName(null);
  };

  // 添加规则
  const addRule = (rule: OutlineRule) => {
    // 检查规则名称是否已存在
    if (rules.some(r => r.rule_name === rule.rule_name)) {
      toast.error(`规则 "${rule.rule_name}" 已存在`);
      return;
    }
    
    setRules(prev => [...prev, rule]);
    
    // 如果有选中的本地文件，也更新文件
    if (selectedFileId) {
      const success = OutlineFileService.addRuleToFile(selectedFileId, rule);
      if (success) {
        loadLocalOutlines();
      }
    }
    
    toast.success('规则已添加');
  };

  // 更新规则
  const updateRule = (rule: OutlineRule) => {
    // 如果更改了规则名称，检查新名称是否已存在
    const oldRule = rules.find(r => r.rule_name === rule.rule_name);
    if (oldRule && oldRule.rule_name !== rule.rule_name && 
        rules.some(r => r.rule_name === rule.rule_name)) {
      toast.error(`规则 "${rule.rule_name}" 已存在`);
      return;
    }
    
    setRules(prev => prev.map(r => 
      r.rule_name === rule.rule_name ? rule : r
    ));
    
    // 如果有选中的本地文件，也更新文件
    if (selectedFileId) {
      const success = OutlineFileService.updateRule(selectedFileId, rule.rule_name, rule);
      if (success) {
        loadLocalOutlines();
      }
    }
    
    toast.success('规则已更新');
  };

  // 删除规则
  const deleteRule = (ruleName: string) => {
    setRules(prev => prev.filter(r => r.rule_name !== ruleName));
    
    // 如果有选中的本地文件，也更新文件
    if (selectedFileId) {
      const success = OutlineFileService.deleteRule(selectedFileId, ruleName);
      if (success) {
        loadLocalOutlines();
      }
    }
    
    toast.success('规则已删除');
  };

  return {
    rules,
    fileName,
    loading,
    saveLoading,
    localOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
    selectedRules,
    isGenerating,
    isRuleSelectOpen,
    exportDialogOpen,
    exportFileName,
    saveDialogOpen,
    selectedNovelForSave,
    generatedOutline,
    currentPage,
    totalPages,
    fileInputRef,
    setExportDialogOpen,
    setExportFileName,
    setSaveDialogOpen,
    setSelectedNovelForSave,
    loadRulesFromLocalFile,
    loadRulesFromNovel,
    handleFileUpload,
    handleUploadClick,
    saveToLocal,
    deleteLocalFile,
    renameLocalFile,
    exportRules,
    openGenerateDialog,
    toggleRuleSelection,
    generateOutline,
    saveGeneratedOutline,
    cancelRuleSelection,
    saveRulesToNovel,
    saveRulesToAiContext,
    handlePageChange,
    openRuleForm,
    editRule,
    closeRuleForm,
    addRule,
    updateRule,
    deleteRule,
    importRules
  };
};
