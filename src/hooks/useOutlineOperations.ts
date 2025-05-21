
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';

export const useOutlineOperations = () => {
  const [rules, setRules] = useState<OutlineRule[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if the file is JSON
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
          // Validate the structure of each rule
          const validRules = parsedRules.filter(rule => 
            rule.rule_name && 
            Array.isArray(rule.parameters) && 
            rule.explanation
          );
          
          if (validRules.length !== parsedRules.length) {
            toast.warning('有些规则格式不正确，已被过滤');
          }
          
          setRules(validRules);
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

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleGenerateOutline = () => {
    if (rules.length === 0) {
      toast.warning('请先上传大纲规则文件');
      return;
    }
    
    setLoading(true);
    // 这里可以添加生成大纲的AI功能
    // 暂时只是模拟
    setTimeout(() => {
      setLoading(false);
      toast.success('大纲生成功能正在开发中');
    }, 1500);
  };

  return {
    rules,
    fileName,
    loading,
    fileInputRef,
    handleFileUpload,
    handleUploadClick,
    handleGenerateOutline
  };
};
