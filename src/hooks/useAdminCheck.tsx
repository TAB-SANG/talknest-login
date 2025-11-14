import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useAdminCheck = () => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user?.id) {
        console.log('useAdminCheck: 用户未登录或无ID');
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      console.log('useAdminCheck: 检查用户管理员状态', { userId: user.id, email: user.email });

      try {
        const { data, error } = await supabase
          .from('user_roles' as any)
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle() as any;

        console.log('useAdminCheck: 查询结果', { data, error });

        if (error) {
          console.error('检查管理员状态失败:', error);
          setIsAdmin(false);
        } else {
          const isAdminUser = !!data;
          console.log('useAdminCheck: 是否为管理员', isAdminUser);
          setIsAdmin(isAdminUser);
        }
      } catch (error) {
        console.error('检查管理员状态异常:', error);
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminStatus();
  }, [user?.id]);

  return { isAdmin, isLoading };
};
