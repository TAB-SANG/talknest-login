
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useOutlineOperations = () => {
  const { user } = useAuth();
  const [rules, setRules] = useState<OutlineRule[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [savedOutlines, setSavedOutlines] = useState<{id: string, name: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 加载已保存的大纲规则集合
  useEffect(() => {
    if (user) {
      loadSavedOutlines();
    }
  }, [user]);

  const loadSavedOutlines = async () => {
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
      
      setSavedOutlines(outlines);
    } catch (error) {
      console.error('加载大纲失败:', error);
      toast.error('无法加载已保存的大纲');
    }
  };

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

  const handleGenerateOutline = async () => {
    if (rules.length === 0) {
      toast.warning('请先上传大纲规则文件');
      return;
    }
    
    setLoading(true);
    try {
      // 这里将来可以集成AI生成大纲的功能
      // 目前模拟一个延迟
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('大纲生成功能正在开发中');
    } catch (error) {
      console.error('生成大纲失败:', error);
      toast.error('生成大纲失败');
    } finally {
      setLoading(false);
    }
  };

  // 保存大纲规则到用户的大纲上下文中
  const saveRulesToContext = async () => {
    if (!user || rules.length === 0) {
      toast.warning('请先上传大纲规则文件并登录');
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
      
      toast.success('大纲规则已保存到设置');
      setSaveLoading(false);
    } catch (error) {
      console.error('保存大纲规则失败:', error);
      toast.error('保存规则到设置失败');
      setSaveLoading(false);
    }
  };

  return {
    rules,
    fileName,
    loading,
    saveLoading,
    savedOutlines,
    fileInputRef,
    handleFileUpload,
    handleUploadClick,
    handleGenerateOutline,
    saveRulesToContext
  };
};
