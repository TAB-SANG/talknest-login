
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type User = {
  id: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  isVip: boolean;
  vipExpiry?: Date;
  membershipTier?: string;
  wordsQuota?: number;
  membershipStartDate?: Date;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
  resetPassword: (email: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on component mount
  useEffect(() => {
    const setupAuth = async () => {
      try {
        // First set up auth state listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          (event, session) => {
            if (session?.user) {
              setUser({
                id: session.user.id,
                displayName: session.user.user_metadata.display_name || 
                  `用户${session.user.email?.split('@')[0]}`,
                email: session.user.email || '',
                avatarUrl: session.user.user_metadata.avatar_url,
                isVip: session.user.user_metadata.is_vip || false,
                vipExpiry: session.user.user_metadata.vip_expiry ? 
                  new Date(session.user.user_metadata.vip_expiry) : undefined,
                membershipTier: session.user.user_metadata.membership_tier,
                wordsQuota: session.user.user_metadata.words_quota,
                membershipStartDate: session.user.user_metadata.membership_start_date ? 
                  new Date(session.user.user_metadata.membership_start_date) : undefined,
              });
            } else {
              setUser(null);
            }
          }
        );

        // Then check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser({
            id: session.user.id,
            displayName: session.user.user_metadata.display_name || 
              `用户${session.user.email?.split('@')[0]}`,
            email: session.user.email || '',
            avatarUrl: session.user.user_metadata.avatar_url,
            isVip: session.user.user_metadata.is_vip || false,
            vipExpiry: session.user.user_metadata.vip_expiry ? 
              new Date(session.user.user_metadata.vip_expiry) : undefined,
            membershipTier: session.user.user_metadata.membership_tier,
            wordsQuota: session.user.user_metadata.words_quota,
            membershipStartDate: session.user.user_metadata.membership_start_date ? 
              new Date(session.user.user_metadata.membership_start_date) : undefined,
          });
        }

        return () => {
          subscription.unsubscribe();
        };
      } catch (error) {
        console.error('Authentication error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    setupAuth();
  }, []);

  // Sign up with email and password
  const signup = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      // Validate email format
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast.error('请输入有效的邮箱地址');
        throw new Error('Invalid email format');
      }
      
      // Validate password
      if (!password || password.length < 6) {
        toast.error('密码长度至少为6位');
        throw new Error('Password too short');
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error('Signup error:', error);
        if (error.message.includes('already registered')) {
          toast.error('该邮箱已注册，请直接登录');
        } else {
          toast.error('注册失败: ' + error.message);
        }
        throw error;
      }

      if (data?.user) {
        toast.success('注册成功，请登录');
      }
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Login with email and password
  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast.error('请输入有效的邮箱地址');
        throw new Error('Invalid email format');
      }

      if (!password) {
        toast.error('请输入密码');
        throw new Error('Password required');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        if (error.message.includes('Invalid login credentials')) {
          toast.error('邮箱或密码错误');
        } else {
          toast.error('登录失败: ' + error.message);
        }
        throw error;
      }

      if (data?.user) {
        toast.success('登录成功');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast.error('请输入有效的邮箱地址');
        return false;
      }
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password',
      });
      
      if (error) {
        console.error('Reset password error:', error);
        toast.error('发送重置密码邮件失败: ' + error.message);
        return false;
      }
      
      toast.success('重置密码邮件已发送至您的邮箱');
      return true;
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error('发送重置密码邮件失败，请重试');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      toast.info('已退出登录');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('退出登录失败，请重试');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        resetPassword,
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
