
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export interface Agent {
  code: string;
  name: string;
}

export const useMembership = (open: boolean) => {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentCode, setAgentCode] = useState('');
  const [agents, setAgents] = useState<Array<Agent>>([]);
  
  // 生成01-99的代理编码列表
  useEffect(() => {
    if (open) {
      fetchAgents();
    }
  }, [open]);
  
  const fetchAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('agent_code, display_name')
        .eq('is_agent', true);
        
      if (error) throw error;
      
      if (data && data.length > 0) {
        setAgents(data.map(agent => ({ 
          code: agent.agent_code || '', 
          name: agent.display_name || '代理' 
        })));
      } else {
        // 如果没有找到代理，生成01-99的代码列表
        const generatedAgents = [];
        for (let i = 1; i <= 99; i++) {
          const code = i.toString().padStart(2, '0');
          generatedAgents.push({
            code: code,
            name: `代理${code}`
          });
        }
        setAgents(generatedAgents);
      }
      
      // 默认选择第一个代理
      if (data && data.length > 0) {
        setAgentCode(data[0].agent_code || '01');
      } else {
        setAgentCode('01');
      }
    } catch (error) {
      console.error('获取代理列表失败:', error);
      // 生成默认的01-99代理列表
      const defaultAgents = [];
      for (let i = 1; i <= 99; i++) {
        const code = i.toString().padStart(2, '0');
        defaultAgents.push({
          code: code,
          name: `代理${code}`
        });
      }
      setAgents(defaultAgents);
      setAgentCode('01');
    }
  };
  
  return {
    isProcessing,
    setIsProcessing,
    agentCode,
    setAgentCode,
    agents
  };
};
