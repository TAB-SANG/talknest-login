
import { useState } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { Message } from '@/contexts/ApiContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SendMessageOptions {
  prompt: string;
  context?: string;
}

export function useApiMessages() {
  const { getSettings } = useSettings();
  const [isProcessing, setIsProcessing] = useState(false);

  /**
   * Sends a message to the AI and returns the AI's response
   */
  const sendMessageToAI = async (content: string): Promise<Message> => {
    setIsProcessing(true);
    
    try {
      // Get current settings
      const currentSettings = await getSettings();
      
      // Use settings from the settings library
      const writingPrompt = currentSettings.writingPrompt || 
        '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。';
      
      const writingContext = currentSettings.writingContext || '';
      
      // Call the Edge Function
      const { data, error } = await supabase.functions.invoke('writing-ai', {
        body: {
          prompt: content,
          context: '',
          writingPrompt,
          writingContext
        }
      });
      
      if (error) {
        throw error;
      }
      
      // Return the AI's response as a message
      return {
        id: 'msg-' + Date.now(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('Failed to send message to AI:', error);
      toast.error('生成内容失败，请重试');
      
      // Return an error message
      return {
        id: 'msg-' + Date.now(),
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
