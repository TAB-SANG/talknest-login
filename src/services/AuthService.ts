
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
      options: {
        emailRedirectTo: window.location.origin + '/login'
      }
    });

    if (error) {
      console.error('注册错误:', error);
      if (error.message.includes('already registered')) {
        toast.error('该邮箱已注册，请直接登录');
      } else if (error.message.includes('rate limit')) {
        toast.error('您的注册请求过于频繁，请稍后再试');
      } else {
        toast.error('注册失败: ' + this.getChineseErrorMessage(error.message));
      }
      throw error;
    }

    if (data?.user) {
      if (data.session) {
        toast.success('注册成功');
      } else {
        toast.success('注册成功，请查收验证邮件完成注册');
      }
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

    if (!navigator.onLine) {
      toast.error('网络连接不可用，请检查您的网络设置');
      throw new Error('No network connection');
    }

    console.log('AuthService: 开始登录认证...');
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('登录错误:', error);
      if (error.message.includes('Invalid login credentials')) {
        toast.error('邮箱或密码错误');
      } else if (error.message.includes('Email not confirmed')) {
        toast.error('邮箱尚未验证，请先查收并点击验证邮件中的链接');
      } else if (error.message.includes('rate limit')) {
        toast.error('您的登录请求过于频繁，请稍后再试');
      } else {
        toast.error('登录失败: ' + this.getChineseErrorMessage(error.message));
      }
      throw error;
    }

    if (data?.user) {
      console.log('AuthService: 登录认证成功，用户数据:', data.user.email);
      // 移除这里的成功提示，在Context中统一处理
    }
  }

  // Reset password
  async resetPassword(email: string): Promise<boolean> {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('请输入有效的邮箱地址');
      return false;
    }
    
    if (!navigator.onLine) {
      toast.error('网络连接不可用，请检查您的网络设置');
      return false;
    }
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/profile',
    });
    
    if (error) {
      console.error('重置密码错误:', error);
      if (error.message.includes('rate limit')) {
        toast.error('您的请求过于频繁，请稍后再试');
      } else if (error.message.includes('not found')) {
        toast.error('该邮箱地址未注册');
      } else {
        toast.error('发送重置密码邮件失败: ' + this.getChineseErrorMessage(error.message));
      }
      return false;
    }
    
    toast.success('重置密码邮件已发送至您的邮箱');
    return true;
  }

  // Logout
  async logout(): Promise<void> {
    if (!navigator.onLine) {
      toast.error('网络连接不可用，请检查您的网络设置');
      throw new Error('No network connection');
    }
    
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('登出错误:', error);
      toast.error('退出登录失败: ' + this.getChineseErrorMessage(error.message));
      throw error;
    }
  }

  // 将英文错误消息转换为中文错误消息
  private getChineseErrorMessage(errorMessage: string): string {
    const errorMap: Record<string, string> = {
      'Invalid login credentials': '邮箱或密码错误',
      'Email not confirmed': '邮箱尚未验证',
      'User already registered': '该邮箱已注册',
      'Password should be at least 6 characters': '密码长度至少为6位',
      'Rate limit exceeded': '请求过于频繁，请稍后再试',
      'Invalid email': '邮箱格式不正确',
      'Unable to validate email address': '无法验证邮箱地址',
      'JWT expired': '登录已过期，请重新登录',
      'Invalid JWT': '无效的身份凭证，请重新登录',
      'User not found': '用户不存在',
      'Unable to connect': '无法连接到服务器',
      'Email link is invalid or has expired': '邮件链接无效或已过期',
    };

    for (const key in errorMap) {
      if (errorMessage.includes(key)) {
        return errorMap[key];
      }
    }
    
    return errorMessage; // 如果没有匹配的错误，返回原始错误
  }
}
