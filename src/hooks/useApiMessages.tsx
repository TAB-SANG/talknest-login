
import { useState } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { Message } from '@/contexts/ApiContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function useApiMessages() {
  const { getSettings } = useSettings();
  const [isProcessing, setIsProcessing] = useState(false);

  const sendMessageToAI = async (content: string): Promise<Message> => {
    setIsProcessing(true);
    
    try {
      // 获取最新设置
      const currentSettings = await getSettings();
      
      const writingPrompt = currentSettings.writingPrompt || 
        '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。';
      
      const writingContext = currentSettings.writingContext || '';
      
      // 调用 Edge Function
      const { data, error } = await supabase.functions.invoke('writing-ai', {
        body: {
          prompt: content,
          context: '',
          writingPrompt: writingPrompt,
          writingContext: writingContext
        }
      });
      
      if (error) {
        throw error;
      }
      
      return {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('发送消息到AI失败:', error);
      toast.error('生成内容失败，请重试');
      
      // 返回一个错误消息
      return {
        id: 'msg-' + (Date.now() + 1),
        role: 'assistant',
        content: '抱歉，我在生成内容时遇到了问题。请稍后再试。',
        timestamp: new Date(),
      };
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    isProcessing,
    sendMessageToAI
  };
}
