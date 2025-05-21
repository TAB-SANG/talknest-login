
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
  
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // 开始生成大纲
  const startOutlineGeneration = async () => {
    if (selectedRules.length === 0) {
      toast.warning('请至少选择一条规则');
      return;
    }

    setIsGenerating(true);
    try {
      // 这里将来可以集成AI生成大纲的功能
      // 目前模拟一个延迟
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('大纲生成功能正在开发中');
      
      // 关闭规则选择对话框
      setIsRuleSelectOpen(false);
      setSelectedRules([]);
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error('生成大纲失败');
    } finally {
      setIsGenerating(false);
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
    startOutlineGeneration,
    cancelRuleSelection,
    saveRulesToNovel,
    saveRulesToAiContext
  };
};
