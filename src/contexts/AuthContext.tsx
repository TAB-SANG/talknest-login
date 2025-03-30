
import React, { createContext, useContext, useState, useEffect } from 'react';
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
  login: (phone: string) => Promise<void>;
  logout: () => void;
  verifyWeChatLogin: (qrCodeToken: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on component mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Retrieve user from localStorage (this will be replaced with Supabase auth)
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error('Authentication error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Mock login function (replace with actual WeChat login)
  const login = async (phone: string) => {
    setIsLoading(true);

    try {
      // This is a mock user - will be replaced with actual authentication
      const mockUser: User = {
        id: 'user-' + Date.now(),
        displayName: '用户' + phone.substring(phone.length - 4),
        phone: phone,
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + Date.now(),
        isVip: false,
      };

      // Save to localStorage (temporary solution before Supabase)
      localStorage.setItem('user', JSON.stringify(mockUser));
      setUser(mockUser);
      toast.success('登录成功');
    } catch (error) {
      console.error('Login error:', error);
      toast.error('登录失败，请重试');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyWeChatLogin = async (qrCodeToken: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      // This is a mock function - would normally check with WeChat API
      console.log('Verifying WeChat login with token:', qrCodeToken);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock successful verification
      const mockUser: User = {
        id: 'wx-user-' + Date.now(),
        displayName: '微信用户' + Math.floor(Math.random() * 1000),
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wx' + Date.now(),
        isVip: false,
      };
      
      localStorage.setItem('user', JSON.stringify(mockUser));
      setUser(mockUser);
      toast.success('微信登录成功');
      return true;
    } catch (error) {
      console.error('WeChat verification error:', error);
      toast.error('微信登录失败，请重试');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    toast.info('已退出登录');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        verifyWeChatLogin,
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
