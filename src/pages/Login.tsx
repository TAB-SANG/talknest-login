
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Loader2, Mail, Lock, UserPlus, LogIn } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const { login, signup, isAuthenticated, resetPassword, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chat');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async () => {
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate('/chat');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async () => {
    setIsSubmitting(true);
    try {
      await signup(email, password);
      // After signup, switch back to login view
      setIsSignUp(false);
      toast.success('注册成功，请登录');
    } catch (error) {
      console.error('Signup error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setIsSubmitting(true);
    try {
      const success = await resetPassword(email);
      if (success) {
        // After sending reset email, switch back to login view
        setIsForgotPassword(false);
      }
    } catch (error) {
      console.error('Reset password error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">TalkNest</h1>
          <p className="text-muted-foreground mt-2">AI智能助手，为您解答各类问题</p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>
              {isForgotPassword 
                ? '找回密码' 
                : isSignUp 
                  ? '注册账号' 
                  : '欢迎使用'}
            </CardTitle>
            <CardDescription>
              {isForgotPassword 
                ? '请输入您的邮箱地址，我们将发送重置密码链接' 
                : isSignUp 
                  ? '请使用邮箱注册新账号' 
                  : '请使用邮箱登录'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">邮箱地址</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="请输入邮箱地址"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              {!isForgotPassword && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label htmlFor="password" className="text-sm font-medium">密码</label>
                    {!isSignUp && (
                      <button 
                        type="button" 
                        onClick={() => setIsForgotPassword(true)}
                        className="text-xs text-primary hover:underline"
                      >
                        忘记密码？
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      id="password"
                      type="password"
                      placeholder={isSignUp ? "设置6位以上密码" : "请输入密码"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {isSignUp && (
                    <p className="text-xs text-muted-foreground">
                      密码至少需要6个字符
                    </p>
                  )}
                </div>
              )}
              
              <Button 
                className="w-full mt-4" 
                onClick={isForgotPassword ? handleResetPassword : isSignUp ? handleSignUp : handleLogin}
                disabled={isSubmitting || isLoading}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isForgotPassword ? '发送重置链接中...' : isSignUp ? '注册中...' : '登录中...'}
                  </>
                ) : (
                  <>
                    {isForgotPassword ? (
                      <>发送重置邮件</>
                    ) : isSignUp ? (
                      <>
                        <UserPlus className="mr-2 h-4 w-4" />
                        注册新账号
                      </>
                    ) : (
                      <>
                        <LogIn className="mr-2 h-4 w-4" />
                        登录
                      </>
                    )}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            {isForgotPassword ? (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setIsForgotPassword(false)}
              >
                返回登录
              </Button>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setPassword(''); // Clear password when switching modes
                }}
              >
                {isSignUp ? '已有账号？点击登录' : '没有账号？点击注册'}
              </Button>
            )}
            <p className="text-xs text-center text-muted-foreground">
              {isForgotPassword ? 
                '我们将发送重置密码链接到您的邮箱' : 
                '登录即表示您同意我们的服务条款和隐私政策'}
            </p>
          </CardFooter>
        </Card>
        
        <div className="mt-4 text-center text-sm text-muted-foreground">
          <p>在真实环境中，验证链接将通过邮件发送。</p>
          <p>为了测试，请在Supabase控制台中检查验证链接。</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
