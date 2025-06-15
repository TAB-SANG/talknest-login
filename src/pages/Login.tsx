import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

// 优化登录页面样式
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
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!networkStatus) {
      toast.error('网络连接不可用，请检查您的网络设置');
      return;
    }
    if (!email || !password) {
      toast.error('请输入邮箱和密码');
      return;
    }
    setIsProcessing(true);
    try {
      await login(email, password);
      toast.success('登录成功');
      navigate('/dashboard', { replace: true });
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

  const renderForgotPasswordForm = () => {
    if (resetEmailSent) {
      return (
        <div className="py-8 text-center">
          <div className="mb-4 bg-green-50 p-4 rounded-xl shadow">
            <p className="text-green-600 font-semibold">重置密码链接已发送至您的邮箱。</p>
            <p className="text-green-500 mt-2">请检查邮箱，包括垃圾邮件文件夹。</p>
          </div>
          <p className="text-xs text-gray-400 mt-2 mb-4">
            链接 24 小时内有效。未收到邮件可重试或检查垃圾箱。
          </p>
          <Button
            variant="outline"
            className="mt-2 w-full rounded-lg"
            onClick={() => {
              setIsForgotPassword(false);
              setResetEmailSent(false);
            }}
          >
            返回登录
          </Button>
        </div>
      );
    }
    return (
      <form onSubmit={handleResetPassword} className="space-y-7">
        <div>
          <label className="block text-[15px] font-medium text-gray-700 mb-1">邮箱地址</label>
          <Input
            type="email"
            placeholder="请输入您的邮箱"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-12 rounded-xl border-gray-200 shadow-sm focus:border-primary-400 transition"
          />
        </div>
        <Button
          type="submit"
          className="w-full h-12 rounded-xl text-base font-semibold bg-primary-700 hover:bg-primary-800 transition"
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              发送中...
            </>
          ) : '发送重置链接'}
        </Button>
        <div className="mt-1 text-center">
          <Button
            variant="ghost"
            type="button"
            onClick={() => setIsForgotPassword(false)}
            className="flex items-center justify-center text-gray-500 hover:text-primary-700 w-full"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回登录
          </Button>
        </div>
      </form>
    );
  };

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
          <Card className="rounded-2xl shadow-3d-card border-0 bg-white/90">
            <CardContent className="pt-10 pb-10">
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
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#edeaff] via-[#f7f2ff] to-[#eff3ff] transition-all">
      <div className="max-w-md w-full animate-fade-in">
        {/* 品牌logo与标题 */}
        <div className="flex flex-col justify-center items-center mb-8">
          <div className={`w-16 h-16 ${mainColor} rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition`}>
            <img
              src="/favicon.ico"
              alt="神作助手"
              className="w-8 h-8"
            />
          </div>
          <div className="mt-3 text-center">
            <div className={`text-2xl font-extrabold tracking-wider ${mainTextColor} drop-shadow-sm mb-1`}>神作助手</div>
            <span className="text-xs font-semibold rounded-full px-2 bg-[#efe5ff] text-[#8a4fff]">
              AI小说创作神器
            </span>
          </div>
        </div>
        <Card className="rounded-[24px] shadow-3d-card border-0 bg-white/97 transition-all">
          <CardContent className="pt-10 pb-10 px-7">
            {isForgotPassword ? (
              <>
                <h1 className="text-2xl font-bold text-center mb-8 tracking-tight text-gray-800">重置密码</h1>
                {renderForgotPasswordForm()}
              </>
            ) : (
              <>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="flex p-1 bg-[#f2edff] rounded-2xl gap-4 mb-7 shadow-inner justify-center">
                    <TabsTrigger
                      value="login"
                      className={`flex-1 font-bold text-base py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:${mainTextColor} data-[state=active]:shadow-xl transition`}
                    >
                      登录
                    </TabsTrigger>
                    <TabsTrigger
                      value="register"
                      className={`flex-1 font-bold text-base py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:${mainTextColor} data-[state=active]:shadow-xl transition`}
                    >
                      注册
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="login">
                    <h1 className="text-[27px] font-bold text-center mb-8 text-gray-900 tracking-wide">欢迎回来</h1>
                    <form onSubmit={handleSignIn} className="space-y-7">
                      <div>
                        <label className="block text-[15px] font-medium text-gray-700 mb-1">邮箱地址</label>
                        <Input
                          type="email"
                          placeholder="请输入邮箱"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="h-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50"
                        />
                      </div>
                      <div className="relative flex items-center">
                        <div className="flex-1">
                          <label className="block text-[15px] font-medium text-gray-700 mb-1">密码</label>
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="请输入密码"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="h-12 pr-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50"
                          />
                        </div>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowPassword(!showPassword)}
                          style={{
                            position: "absolute",
                            right: 14,
                            top: "calc(50% + 13px)",
                            transform: "translateY(-50%)",
                            padding: 0,
                            background: "none",
                            lineHeight: "normal",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            height: "36px",
                            width: "36px",
                            borderRadius: "50%",
                          }}
                          className={`transition focus:ring-2 focus:ring-[#8a4fff] text-gray-400 hover:${mainTextColor} hover:bg-[#f4f0ff]`}
                          aria-label={showPassword ? '隐藏密码' : '显示密码'}
                        >
                          {showPassword
                            ? <EyeOff className="w-[22px] h-[22px]" />
                            : <Eye className="w-[22px] h-[22px]" />}
                        </button>
                      </div>
                      <Button
                        type="submit"
                        className={`w-full h-12 text-base font-bold rounded-2xl shadow-md transition ${mainColor} ${mainColorHover}`}
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />登录中...</>
                        ) : '登 录'}
                      </Button>
                    </form>
                    <div className="flex justify-between items-center mt-7">
                      <Button
                        variant="link"
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-sm px-0"
                        style={{ color: '#8a4fff' }}
                      >
                        忘记密码?
                      </Button>
                      <Button
                        variant="ghost"
                        type="button"
                        onClick={() => setActiveTab('register')}
                        className="px-0 text-sm text-gray-400 hover:text-[#8a4fff]"
                      >
                        注册新账号
                      </Button>
                    </div>
                  </TabsContent>
                  <TabsContent value="register">
                    <h1 className="text-[27px] font-bold text-center mb-8 text-gray-900 tracking-wide">注册新账号</h1>
                    <form onSubmit={handleSignUp} className="space-y-7">
                      <div>
                        <label className="block text-[15px] font-medium text-gray-700 mb-1">邮箱地址</label>
                        <Input
                          type="email"
                          placeholder="请输入邮箱"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="h-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50"
                        />
                        <p className="text-xs text-gray-400 mt-1">支持 QQ、163、126 等主流邮箱</p>
                      </div>
                      <div className="relative flex items-center">
                        <div className="flex-1">
                          <label className="block text-[15px] font-medium text-gray-700 mb-1">密码</label>
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="请设置登录密码"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="h-12 pr-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50"
                          />
                        </div>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowPassword(!showPassword)}
                          style={{
                            position: "absolute",
                            right: 14,
                            top: "calc(50% + 13px)",
                            transform: "translateY(-50%)",
                            padding: 0,
                            background: "none",
                            lineHeight: "normal",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            height: "36px",
                            width: "36px",
                            borderRadius: "50%",
                          }}
                          className={`transition focus:ring-2 focus:ring-[#8a4fff] text-gray-400 hover:${mainTextColor} hover:bg-[#f4f0ff]`}
                          aria-label={showPassword ? '隐藏密码' : '显示密码'}
                        >
                          {showPassword
                            ? <EyeOff className="w-[22px] h-[22px]" />
                            : <Eye className="w-[22px] h-[22px]" />}
                        </button>
                        <p className="text-xs text-gray-400 mt-1 absolute left-0 top-[calc(100%+4px)]">密码长度不能少于6位</p>
                      </div>
                      <Button
                        type="submit"
                        className={`w-full h-12 text-base font-bold rounded-2xl shadow-md transition ${mainColor} ${mainColorHover}`}
                        disabled={isProcessing}
                      >
                        {isProcessing ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />注册中...</>
                        ) : '注 册'}
                      </Button>
                      <p className="text-xs text-gray-400 text-center mt-3">注册即视为同意我们的服务条款和隐私政策</p>
                    </form>
                    <div className="flex justify-end items-center mt-7">
                      <Button
                        variant="ghost"
                        type="button"
                        onClick={() => setActiveTab('login')}
                        className="px-0 text-sm text-gray-400 hover:text-[#8a4fff]"
                      >
                        返回登录
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="h-8" />
      <div className="text-xs text-[#c7bfff] mt-6 text-center select-none">© {new Date().getFullYear()} 神作助手 - AI 小说创作</div>
    </div>
  );
};

export default Login;
