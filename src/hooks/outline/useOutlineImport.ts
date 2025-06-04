
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';

export const useOutlineImport = (
  setRules: (rules: OutlineRule[] | ((prevRules: OutlineRule[]) => OutlineRule[])) => void,
  saveUploadedRulesFile?: (fileName: string, rules: OutlineRule[]) => boolean
) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 导入对话框状态
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  // 处理文件上传
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件是否为JSON格式
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      toast.error('请上传 JSON 格式的文件');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedRules = JSON.parse(content);
        
        if (Array.isArray(parsedRules)) {
          // 验证每条规则的结构
          const validRules = parsedRules.filter(rule => 
            rule.rule_name || rule.rule_type || rule.name
          );
          
          // 处理可能没有新字段的旧数据，确保有 id
          const updatedRules: OutlineRule[] = validRules.map(rule => {
            // 处理规则名称
            const ruleName = rule.rule_name || rule.rule_type || rule.name || rule.title || '未命名规则';
            
            // 处理参数 - 统一转换为字符串数组
            let parameters: string[] = [];
            if (Array.isArray(rule.parameters)) {
              parameters = rule.parameters.map((p: any) => String(p));
            } else if (rule.trigger_frequency) {
              const matches = String(rule.trigger_frequency).match(/(\d+)-(\d+)/);
              if (matches) {
                parameters = [matches[1], matches[2]];
              } else {
                const num = parseInt(String(rule.trigger_frequency));
                if (!isNaN(num)) {
                  parameters = [String(num)];
                }
              }
            }
            
            return {
              id: rule.id || crypto.randomUUID(), // 确保有 id
              rule_name: ruleName,
              parameters: parameters,
              explanation: rule.explanation || rule.description || '',
              purpose: rule.purpose || rule.role || rule.usage || '',
              content: rule.content || rule.description || '',
              chapter_cycle: rule.chapter_cycle || rule.cycle || rule.duration || '',
              placement: rule.placement || rule.position || rule.place || '',
              reader_attraction: rule.reader_attraction || rule.attract_reader || rule.attraction || '',
              novel_types: rule.novel_types || rule.applicable_context || rule.genres || ''
            };
          });
          
          if (validRules.length !== parsedRules.length) {
            toast.warning('有些规则格式不正确，已被过滤');
          }
          
          // 保存为规则文件
          const fileName = file.name.replace('.json', '');
          if (saveUploadedRulesFile) {
            const saved = saveUploadedRulesFile(fileName, updatedRules);
            if (saved) {
              // 只有保存成功才设置到当前规则
              setRules(updatedRules);
            }
          } else {
            // 如果没有保存函数，直接设置规则
            setRules(updatedRules);
            toast.success('大纲规则已成功加载');
          }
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
    
    // 确保导入的规则都有 id
    const updatedImportedRules: OutlineRule[] = importedRules.map(rule => ({
      id: rule.id || crypto.randomUUID(), // 确保有 id
      rule_name: rule.rule_name,
      parameters: rule.parameters.map(p => String(p)), // 确保转换为字符串数组
      explanation: rule.explanation,
      purpose: rule.purpose || '',
      content: rule.content || '',
      chapter_cycle: rule.chapter_cycle || '',
      placement: rule.placement || '',
      reader_attraction: rule.reader_attraction || '',
      novel_types: rule.novel_types || ''
    }));
    
    setRules((prevRules: OutlineRule[]) => {
      // 检查是否有重复规则
      const existingRuleNames = new Set(prevRules.map(r => r.rule_name));
      const newRules = updatedImportedRules.filter(rule => !existingRuleNames.has(rule.rule_name));
      
      if (newRules.length !== updatedImportedRules.length) {
        toast.warning(`有${updatedImportedRules.length - newRules.length}条规则与现有规则重复，已过滤`);
      }
      
      return [...prevRules, ...newRules];
    });
    
    toast.success(`已导入${importedRules.length}条规则`);
  };

  // 处理上传按钮点击
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return {
    fileInputRef,
    isImportDialogOpen,
    setIsImportDialogOpen,
    handleFileUpload,
    importRules,
    handleUploadClick
  };
};
