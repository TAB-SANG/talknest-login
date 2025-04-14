
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { formatKnowledgeBaseForAI } from '@/utils/knowledgeBaseUtils';

/**
 * Hook for knowledge base operations
 * @param {object} user - Current authenticated user
 * @param {function} updateLocalSettings - Function to update local settings
 * @returns Knowledge base operations
 */
export function useKnowledgeBase(
  user: any | null,
  updateLocalSettings: (newTagsContext: string) => Promise<void>
) {
  const [isLoadingKnowledgeBase, setIsLoadingKnowledgeBase] = useState(false);
  const [knowledgeBaseContent, setKnowledgeBaseContent] = useState<string>('');

  /**
   * Load knowledge base content from Supabase
   */
  const loadKnowledgeBase = async () => {
    try {
      setIsLoadingKnowledgeBase(true);
      
      const { data, error } = await supabase
        .from('knowledge_base')
        .select('axis, tag, explanation, examples')
        .order('axis', { ascending: true });
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        // Format knowledge base data for AI
        const formattedContent = formatKnowledgeBaseForAI(data);
        setKnowledgeBaseContent(formattedContent);
        
        // Update tags context with knowledge base content
        await updateLocalSettings(formattedContent);
        
        console.info('知识库已加载，包含', data.length, '条记录');
      } else {
        console.info('知识库为空');
      }
      
      return Promise.resolve();
    } catch (error) {
      console.error('加载知识库失败:', error);
      toast.error('加载知识库失败');
      return Promise.reject(error);
    } finally {
      setIsLoadingKnowledgeBase(false);
    }
  };

  return {
    isLoadingKnowledgeBase,
    knowledgeBaseContent,
    loadKnowledgeBase,
  };
}
