
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export class AuthService {
  // Sign up with email and password
  async signup(email: string, password: string): Promise<void> {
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
  }

  // Login with email and password
  async login(email: string, password: string): Promise<void> {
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
  }

  // Reset password
  async resetPassword(email: string): Promise<boolean> {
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
  }

  // Logout
  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Logout error:', error);
      toast.error('退出登录失败: ' + error.message);
      throw error;
    }
  }
}
