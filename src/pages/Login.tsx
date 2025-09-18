
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import LoginLogo from '@/components/login/LoginLogo';
import LoginCard from '@/components/login/LoginCard';
import ResetPasswordBlock from '@/components/login/ResetPasswordBlock';
import LoginTabs from '@/components/login/LoginTabs';
import TestLoginHelper from '@/components/debug/TestLoginHelper';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/';

  const { user, login, signup, resetPassword, isLoading } = useAuth();

  // State variables for login/signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(navigator.onLine);
  const [activeTab, setActiveTab] = useState('login');

  // State for forgot password
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  // 主色调：更鲜艳
  const mainColor = 'bg-[#8a4fff]';
  const mainColorHover = 'hover:bg-[#7c3aed]';
  const mainTextColor = 'text-[#8a4fff]';

  useEffect(() => {
    const handleOnline = () => setNetworkStatus(true);
    const handleOffline = () => setNetworkStatus(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (user) {
      console.log('检测到用户登录，准备跳转...');
      console.log('用户信息:', user);
      console.log('跳转目标:', from);
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('请填写邮箱和密码');
      return;
    }

    if (!networkStatus) {
      toast.error('网络连接不可用，请检查网络设置');
      return;
    }

    setIsProcessing(true);
    try {
      console.log('提交登录表单...');
      await login(email, password);
      console.log('登录完成，用户状态应该已更新');
      // 移除手动跳转，让useEffect处理
    } catch (error) {
      // 已在useAuth中处理
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!networkStatus) {
      toast.error('网络连接不可用，请检查您的网络设置');
      return;
    }
    if (!email || !password) {
      toast.error('请输入邮箱和密码');
      return;
    }
    if (password.length < 6) {
      toast.error('密码长度不能少于6位');
      return;
    }
    setIsProcessing(true);
    try {
      await signup(email, password);
      setEmail('');
      setPassword('');
      toast.success('注册成功！请检查您的邮箱完成验证');
      setActiveTab('login');
    } catch (error) {
      // 已在useAuth中处理
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!networkStatus) {
      toast.error('网络连接不可用，请检查您的网络设置');
      return;
    }
    if (!email) {
      toast.error('请输入邮箱地址');
      return;
    }
    setIsProcessing(true);
    try {
      const success = await resetPassword(email);
      if (success) setResetEmailSent(true);
    } catch (error) {
      // 已在useAuth中处理
    } finally {
      setIsProcessing(false);
    }
  };

  const renderForgotPasswordForm = () => (
    <ResetPasswordBlock
      email={email}
      setEmail={setEmail}
      isProcessing={isProcessing}
      resetEmailSent={resetEmailSent}
      onSubmit={handleResetPassword}
      onBack={() => {
        setIsForgotPassword(false);
        setResetEmailSent(false);
      }}
    />
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f8f3ff] via-[#ebe6ff] to-[#e0f6ff] transition-all">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#7C3AED]" />
          <p className="font-bold text-gray-500">正在加载...</p>
        </div>
      </div>
    );
  }

  if (!networkStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f8f3ff] via-[#ebe6ff] to-[#e0f6ff] transition-all">
        <div className="w-full max-w-md p-2">
          <LoginCard>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-3">网络连接已断开</h2>
              <p className="text-gray-600 mb-6">您必须保持网络连接才能登录和使用本应用</p>
              <Button
                onClick={() => window.location.reload()}
                className={`w-full h-12 font-semibold rounded-xl ${mainColor} ${mainColorHover}`}
              >
                重试连接
              </Button>
            </div>
          </LoginCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#edeaff] via-[#f7f2ff] to-[#eff3ff] transition-all">
      <div className="max-w-md w-full animate-fade-in">
        <LoginLogo />
        <LoginCard>
          {isForgotPassword ? (
            <>
              <h1 className="text-2xl font-bold text-center mb-8 tracking-tight text-gray-800">重置密码</h1>
              {renderForgotPasswordForm()}
            </>
          ) : (
            <LoginTabs
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              email={email}
              password={password}
              setEmail={setEmail}
              setPassword={setPassword}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              isProcessing={isProcessing}
              mainColor={mainColor}
              mainColorHover={mainColorHover}
              mainTextColor={mainTextColor}
              handleSignIn={handleSignIn}
              handleSignUp={handleSignUp}
              setIsForgotPassword={setIsForgotPassword}
            />
          )}
        </LoginCard>
      </div>
      <TestLoginHelper />
      <div className="h-8" />
      <div className="text-xs text-[#c7bfff] mt-6 text-center select-none">© {new Date().getFullYear()} 神作助手 - AI 小说创作</div>
    </div>
  );
};

export default Login;
