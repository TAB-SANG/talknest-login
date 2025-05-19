import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { AuthService } from '@/services/AuthService';
import { UserCacheService } from '@/services/UserCacheService';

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
  const syncIntervalRef = useRef<number | null>(null);
  const authService = new AuthService();

  // 监听网络状态
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 设置用户数据（支持离线和在线模式）
  const setUserData = async (supabaseUser: any, offlineMode: boolean = false) => {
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
        vipExpiry: supabaseUser.user_metadata?.vip_expiry ? 
          new Date(supabaseUser.user_metadata.vip_expiry) : undefined,
        membershipTier: supabaseUser.user_metadata?.membership_tier,
        wordsQuota: supabaseUser.user_metadata?.words_quota,
        userCode: supabaseUser.user_metadata?.user_code,
        isAgent: supabaseUser.user_metadata?.is_agent,
        agentCode: supabaseUser.user_metadata?.agent_code,
        membershipStartDate: supabaseUser.user_metadata?.membership_start_date ? 
          new Date(supabaseUser.user_metadata.membership_start_date) : undefined,
      };

      // 如果在线，从数据库获取更多详细信息
      if (!offlineMode && navigator.onLine) {
        // 获取更多用户资料
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', supabaseUser.id)
          .maybeSingle();
        
        if (profile) {
          userData.displayName = profile.display_name || userData.displayName;
          userData.avatarUrl = profile.avatar_url || userData.avatarUrl;
          userData.isVip = profile.is_vip || false;
          userData.vipExpiry = profile.vip_expiry ? new Date(profile.vip_expiry) : undefined;
          userData.membershipTier = profile.membership_tier;
          userData.wordsQuota = profile.words_quota;
          userData.userCode = profile.user_code;
          userData.isAgent = profile.is_agent;
          userData.agentCode = profile.agent_code;
          userData.membershipStartDate = profile.membership_start_date ? 
            new Date(profile.membership_start_date) : undefined;
        }

        // 缓存用户详细资料
        UserCacheService.cacheUserProfile({
          id: userData.id,
          displayName: userData.displayName,
          email: userData.email || null,
          avatarUrl: userData.avatarUrl || null,
          isVip: userData.isVip,
          vipExpiry: userData.vipExpiry?.toISOString() || null,
          membershipTier: userData.membershipTier || null,
          userCode: userData.userCode || null,
          isAgent: userData.isAgent,
          agentCode: userData.agentCode || null,
          cachedAt: new Date().toISOString(),
        });
      }

      setUser(userData);
      
      // 设置定期同步
      if (!offlineMode && userData.id && !syncIntervalRef.current) {
        const intervalId = UserCacheService.initPeriodicSync(userData.id);
        syncIntervalRef.current = intervalId;
      }
    } catch (error) {
      console.error('设置用户数据时出错:', error);
    }
  };

  // 检查是否有缓存的用户数据
  const checkCachedUser = () => {
    try {
      const cachedProfile = UserCacheService.getCachedProfile();
      
      if (cachedProfile) {
        // 设置用户数据（使用缓存）
        const userData: User = {
          id: cachedProfile.id,
          email: cachedProfile.email || '',
          phone: cachedProfile.phone,
          displayName: cachedProfile.displayName || '用户',
          avatarUrl: cachedProfile.avatarUrl || undefined,
          isVip: cachedProfile.isVip,
          vipExpiry: cachedProfile.vipExpiry ? new Date(cachedProfile.vipExpiry) : undefined,
          membershipTier: cachedProfile.membershipTier || undefined,
          userCode: cachedProfile.userCode || null,
          isAgent: cachedProfile.isAgent,
          agentCode: cachedProfile.agentCode || null,
        };
        
        setUser(userData);
        return true;
      }
      return false;
    } catch (error) {
      console.error('检查缓存用户数据失败:', error);
      return false;
    }
  };

  // 处理认证状态变化
  const handleAuthStateChange = (event: string, session: any) => {
    if (session?.user) {
      // 缓存会话信息
      UserCacheService.cacheSession(session);
      
      // 设置用户数据
      setUserData(session.user);
    } else {
      setUser(null);
      
      // 清除同步间隔
      if (syncIntervalRef.current) {
        UserCacheService.stopPeriodicSync(syncIntervalRef.current);
        syncIntervalRef.current = null;
      }
    }
  };

  // 检查初始会话和设置监听
  useEffect(() => {
    const setupAuth = async () => {
      try {
        setIsLoading(true);
        
        // 设置认证状态变化监听器
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          handleAuthStateChange
        );

        // 检查现有会话
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // 有活跃会话，设置用户数据
          await setUserData(session.user);
        } else if (!navigator.onLine) {
          // 离线模式：尝试使用缓存数据
          const hasCachedUser = checkCachedUser();
          if (hasCachedUser) {
            const cachedSession = UserCacheService.getCachedSession();
            if (cachedSession && cachedSession.refreshToken) {
              try {
                // 尝试使用刷新令牌恢复会话
                const { data: { session } } = await supabase.auth.refreshSession({
                  refresh_token: cachedSession.refreshToken
                });
                
                if (session) {
                  handleAuthStateChange('SIGNED_IN', session);
                }
              } catch (error) {
                console.error('刷新会话失败:', error);
              }
            }
          }
        }

        return () => {
          subscription.unsubscribe();
          
          // 清除同步间隔
          if (syncIntervalRef.current) {
            UserCacheService.stopPeriodicSync(syncIntervalRef.current);
          }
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
      return false;
    }
    
    try {
      setIsLoading(true);
      const success = await UserCacheService.syncProfileFromServer(user.id);
      
      if (success) {
        // 刷新当前用户状态
        const cachedProfile = UserCacheService.getCachedProfile();
        if (cachedProfile) {
          setUser(prev => {
            if (!prev) return null;
            return {
              ...prev,
              displayName: cachedProfile.displayName || prev.displayName,
              avatarUrl: cachedProfile.avatarUrl || prev.avatarUrl,
              isVip: cachedProfile.isVip,
              vipExpiry: cachedProfile.vipExpiry ? new Date(cachedProfile.vipExpiry) : prev.vipExpiry,
              membershipTier: cachedProfile.membershipTier || prev.membershipTier,
              userCode: cachedProfile.userCode || prev.userCode,
              isAgent: cachedProfile.isAgent,
              agentCode: cachedProfile.agentCode || prev.agentCode,
            };
          });
        }
        toast.success('用户数据同步成功');
      } else {
        toast.error('同步失败，请稍后再试');
      }
      
      return success;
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
      await authService.login(email, password);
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
      await authService.logout();
      setUser(null);
      
      // 清除缓存
      UserCacheService.clearCache();
      
      // 清除同步间隔
      if (syncIntervalRef.current) {
        UserCacheService.stopPeriodicSync(syncIntervalRef.current);
        syncIntervalRef.current = null;
      }
      
      toast.info('已退出登录');
    } catch (error) {
      console.error('登出错误:', error);
      toast.error('退出登录失败，请重试');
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
