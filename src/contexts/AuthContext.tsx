
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { AuthService } from '@/services/AuthService';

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
  const authService = new AuthService();

  // Check for existing session on component mount
  useEffect(() => {
    const setupAuth = async () => {
      try {
        // First set up auth state listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          handleAuthStateChange
        );

        // Then check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          transformUserData(session.user);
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

  // Handle auth state changes
  const handleAuthStateChange = (event: string, session: any) => {
    if (session?.user) {
      transformUserData(session.user);
    } else {
      setUser(null);
    }
  };

  // Transform Supabase user data to our application's user model
  const transformUserData = (supabaseUser: any) => {
    setUser({
      id: supabaseUser.id,
      displayName: supabaseUser.user_metadata.display_name || 
        `用户${supabaseUser.email?.split('@')[0]}`,
      email: supabaseUser.email || '',
      avatarUrl: supabaseUser.user_metadata.avatar_url,
      isVip: supabaseUser.user_metadata.is_vip || false,
      vipExpiry: supabaseUser.user_metadata.vip_expiry ? 
        new Date(supabaseUser.user_metadata.vip_expiry) : undefined,
      membershipTier: supabaseUser.user_metadata.membership_tier,
      wordsQuota: supabaseUser.user_metadata.words_quota,
      membershipStartDate: supabaseUser.user_metadata.membership_start_date ? 
        new Date(supabaseUser.user_metadata.membership_start_date) : undefined,
    });
  };

  // Sign up with email and password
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

  // Login with email and password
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

  // Reset password
  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      return await authService.resetPassword(email);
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
      await authService.logout();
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
