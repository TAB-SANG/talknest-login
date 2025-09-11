
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { formatKnowledgeBaseForAI } from '@/utils/knowledgeBaseUtils';

/**
 * Hook for knowledge base operations
 * @param {object} user - Current authenticated user
 * @param {function} updateTagsContext - Function to update tags context
 * @returns Knowledge base operations
 */
export function useKnowledgeBase(
  user: any | null,
  updateTagsContext: (knowledgeBaseContent: string) => Promise<void>
) {
  const [isLoadingKnowledgeBase, setIsLoadingKnowledgeBase] = useState(false);
  const [knowledgeBaseContent, setKnowledgeBaseContent] = useState<string>('');

  /**
   * Load knowledge base content from Supabase
   */
  const loadKnowledgeBase = async () => {
    if (!user) {
      console.log('用户未登录，跳过知识库加载');
      return Promise.resolve();
    }

    try {
      setIsLoadingKnowledgeBase(true);
      
      const { data, error } = await supabase
        .from('knowledge_base')
        .select('axis, tag, explanation, examples')
        .order('axis', { ascending: true });
      
      if (error) {
        // 如果是表不存在错误，静默处理
        if (error.message.includes('relation "public.knowledge_base" does not exist')) {
          console.info('知识库表不存在，跳过加载');
          setKnowledgeBaseContent('');
          return Promise.resolve();
        }
        throw error;
      }
      
      if (data && data.length > 0) {
        // Format knowledge base data for AI
        const formattedContent = formatKnowledgeBaseForAI(data);
        setKnowledgeBaseContent(formattedContent);
        
        // Update tags context with knowledge base content
        await updateTagsContext(formattedContent);
        
        console.info('知识库已加载，包含', data.length, '条记录');
      } else {
        console.info('知识库为空');
        setKnowledgeBaseContent('');
      }
      
      return Promise.resolve();
    } catch (error) {
      console.error('加载知识库失败:', error);
      // 只在非表不存在错误时显示toast
      if (!error.message?.includes('relation "public.knowledge_base" does not exist')) {
        toast.error('加载知识库失败');
      }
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
