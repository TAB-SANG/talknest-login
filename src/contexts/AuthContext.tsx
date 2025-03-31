
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type User = {
  id: string;
  displayName: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  isVip: boolean;
  vipExpiry?: Date;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, code: string) => Promise<void>;
  logout: () => void;
  sendOtp: (phone: string) => Promise<boolean>;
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
                  `用户${session.user.phone?.substring(session.user.phone.length - 4)}`,
                phone: session.user.phone || '',
                avatarUrl: session.user.user_metadata.avatar_url,
                isVip: session.user.user_metadata.is_vip || false,
                vipExpiry: session.user.user_metadata.vip_expiry ? 
                  new Date(session.user.user_metadata.vip_expiry) : undefined,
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
              `用户${session.user.phone?.substring(session.user.phone.length - 4)}`,
            phone: session.user.phone || '',
            avatarUrl: session.user.user_metadata.avatar_url,
            isVip: session.user.user_metadata.is_vip || false,
            vipExpiry: session.user.user_metadata.vip_expiry ? 
              new Date(session.user.user_metadata.vip_expiry) : undefined,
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

  // Send OTP for phone verification
  const sendOtp = async (phone: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      // Validate phone number format (Chinese phone number)
      if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
        toast.error('请输入有效的手机号码');
        return false;
      }
      
      // Send OTP through Supabase Auth
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone,
        options: {
          channel: 'sms',
        }
      });
      
      if (error) {
        console.error('Error sending OTP:', error);
        toast.error('发送验证码失败: ' + error.message);
        return false;
      }
      
      toast.success('验证码已发送至您的手机');
      return true;
    } catch (error) {
      console.error('Send OTP error:', error);
      toast.error('发送验证码失败，请重试');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Login with phone number and OTP code
  const login = async (phone: string, code: string) => {
    setIsLoading(true);

    try {
      if (!code || !/^\d{6}$/.test(code)) {
        toast.error('请输入6位验证码');
        throw new Error('Invalid verification code');
      }

      // Verify OTP code
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token: code,
        type: 'sms'
      });

      if (error) {
        console.error('Verification error:', error);
        toast.error('验证码错误，请重试');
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
        logout,
        sendOtp,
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
