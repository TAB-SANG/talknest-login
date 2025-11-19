
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { AuthService } from '@/services/AuthService';

type User = {
  id: string;
  email?: string;
  phone?: string;
  displayName?: string;
  avatarUrl?: string;
  isVip?: boolean;
  vipExpiry?: string;
  membershipTier?: string;
  wordsQuota?: number;
  storageQuota?: number;
  storageUsed?: number;
  userCode?: string;
  isAgent?: boolean;
  agentCode?: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
  resetPassword: (email: string) => Promise<boolean>;
  isOffline: boolean;
  syncUserData: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const authService = new AuthService();
  
  // 监听网络状态 - 优化版本
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      toast.success('网络连接已恢复');
    };
    
    const handleOffline = () => {
      setIsOffline(true);
      toast.warning('网络连接已断开，部分功能可能不可用');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // 减少检查频率，避免过度干扰
    const networkCheckInterval = setInterval(() => {
      if (!navigator.onLine && !isOffline) {
        setIsOffline(true);
        toast.warning('网络连接不稳定');
      }
    }, 60000); // 改为每分钟检查一次

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(networkCheckInterval);
    };
  }, [user, isOffline]);

  // 设置用户数据（只支持在线模式）
  const setUserData = async (supabaseUser: any) => {
    if (!supabaseUser) {
      setUser(null);
      return;
    }

    try {
      // 基本用户数据
      const userData: User = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        phone: supabaseUser.user_metadata?.phone,
        displayName: supabaseUser.user_metadata?.display_name || 
          `用户${supabaseUser.email?.split('@')[0]}`,
        avatarUrl: supabaseUser.user_metadata?.avatar_url,
        isVip: supabaseUser.user_metadata?.is_vip || false,
        vipExpiry: supabaseUser.user_metadata?.vip_expiry || undefined,
        membershipTier: supabaseUser.user_metadata?.membership_tier,
        wordsQuota: supabaseUser.user_metadata?.words_quota,
        storageQuota: supabaseUser.user_metadata?.storage_quota,
        storageUsed: supabaseUser.user_metadata?.storage_used,
        userCode: supabaseUser.user_metadata?.user_code,
        isAgent: supabaseUser.user_metadata?.is_agent,
        agentCode: supabaseUser.user_metadata?.agent_code,
      };

      // 从数据库获取更多详细信息
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .maybeSingle();
      
      if (profile) {
        userData.displayName = profile.display_name || userData.displayName;
        userData.avatarUrl = profile.avatar_url || userData.avatarUrl;
        userData.isVip = profile.is_vip || false;
        userData.vipExpiry = profile.vip_expiry || undefined;
        userData.membershipTier = profile.membership_tier;
        userData.wordsQuota = profile.words_quota;
        userData.storageQuota = profile.storage_quota;
        userData.storageUsed = profile.storage_used;
        userData.userCode = profile.user_code;
        userData.isAgent = profile.is_agent;
        userData.agentCode = profile.agent_code;
      }

      setUser(userData);
    } catch (error) {
      console.error('设置用户数据时出错:', error);
      setUser(null);
      toast.error('加载用户数据失败，请刷新页面重试');
    }
  };

  // 处理认证状态变化
  const handleAuthStateChange = (event: string, session: any) => {
    if (session?.user) {
      // 设置用户数据
      setUserData(session.user);
    } else {
      setUser(null);
    }
  };

  // 检查初始会话和设置监听
  useEffect(() => {
    const setupAuth = async () => {
      try {
        setIsLoading(true);
        
        // 检查网络连接，如果离线则无法登录
        if (!navigator.onLine) {
          setIsLoading(false);
          return;
        }
        
        // 设置认证状态变化监听器
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          handleAuthStateChange
        );

        // 检查现有会话
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // 有活跃会话，设置用户数据
          await setUserData(session.user);
        }

        return () => {
          subscription.unsubscribe();
        };
      } catch (error) {
        console.error('认证错误:', error);
      } finally {
        setIsLoading(false);
      }
    };

    setupAuth();
  }, []);

  // 手动同步用户数据
  const syncUserData = async (): Promise<boolean> => {
    if (!user?.id || !navigator.onLine) {
      toast.error('网络连接不可用，无法同步数据');
      return false;
    }
    
    try {
      setIsLoading(true);
      
      // 获取最新用户数据
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      if (!currentUser) {
        toast.error('获取用户信息失败');
        return false;
      }
      
      await setUserData(currentUser);
      toast.success('用户数据同步成功');
      
      return true;
    } catch (error) {
      console.error('同步用户数据失败:', error);
      toast.error('数据同步失败');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 注册
  const signup = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      if (!navigator.onLine) {
        toast.error('网络连接不可用，无法注册');
        throw new Error('No network connection');
      }
      await authService.signup(email, password);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // 登录
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      if (!navigator.onLine) {
        toast.error('网络连接不可用，无法登录');
        throw new Error('No network connection');
      }
      
      console.log('开始登录...');
      await authService.login(email, password);
      
      // 等待用户状态更新完成
      console.log('等待用户状态更新...');
      return new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('登录超时，请重试'));
        }, 5000);
        
        const checkUser = () => {
          if (user) {
            console.log('用户状态已更新:', user);
            clearTimeout(timeout);
            resolve();
          } else {
            setTimeout(checkUser, 100);
          }
        };
        checkUser();
      });
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // 重置密码
  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      if (!navigator.onLine) {
        toast.error('网络连接不可用，无法发送重置密码邮件');
        return false;
      }
      return await authService.resetPassword(email);
    } catch (error) {
      console.error('重置密码错误:', error);
      toast.error('发送重置密码邮件失败，请重试');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 登出
  const logout = async () => {
    try {
      if (!navigator.onLine) {
        toast.error('网络连接不可用，无法安全登出');
        // 强制清除本地状态
        setUser(null);
        return;
      }
      
      await authService.logout();
      setUser(null);
      toast.info('已退出登录');
    } catch (error) {
      console.error('登出错误:', error);
      // 即使出错也尝试清除本地状态
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isOffline,
        login,
        signup,
        logout,
        resetPassword,
        syncUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
