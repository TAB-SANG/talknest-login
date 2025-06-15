import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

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

  // 检查网络状态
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

  // 如果用户已登录，重定向到仪表盘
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
      console.error('登录失败:', error);
      // 错误已在useAuth中处理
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
      // 注册成功消息已在useAuth中处理
      setEmail('');
      setPassword('');
      toast.success('注册成功！请检查您的邮箱完成验证');
      setActiveTab('login');
    } catch (error) {
      console.error('注册失败:', error);
      // 错误已在useAuth中处理
    } finally {
      setIsProcessing(false);
    }
  };

  // 处理重置密码请求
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
      if (success) {
        setResetEmailSent(true);
      }
    } catch (error) {
      console.error('重置密码错误:', error);
      // 错误已在useAuth中处理
    } finally {
      setIsProcessing(false);
    }
  };

  const renderForgotPasswordForm = () => {
    if (resetEmailSent) {
      return (
        <div className="py-6 text-center">
          <div className="mb-4 bg-green-50 p-4 rounded-lg shadow-sm">
            <p className="text-green-600 font-medium">重置密码链接已发送至您的邮箱。</p>
            <p className="text-green-600 mt-2">请检查邮箱，包括垃圾邮件文件夹。</p>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            链接 24 小时内有效。未收到邮件可重试或检查垃圾箱。
          </p>
          <Button
            variant="outline"
            className="mt-4 w-full"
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
      <form onSubmit={handleResetPassword} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">邮箱地址</label>
          <Input
            type="email"
            placeholder="请输入您的邮箱"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-12 input-3d"
          />
        </div>
        <Button
          type="submit"
          className="w-full h-12 gradient-button text-lg font-semibold"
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
            onClick={() => setIsForgotPassword(false)}
            className="flex items-center text-gray-500 hover:text-gray-700"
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-white">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="font-medium text-gray-500">正在加载...</p>
        </div>
      </div>
    );
  }

  // 显示网络错误
  if (!networkStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-gray-100">
        <div className="w-full max-w-md p-4">
          <Card className="card-3d">
            <CardContent className="pt-8 pb-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-red-600 mb-3">网络连接已断开</h2>
                <p className="text-gray-600 mb-6">您必须保持网络连接才能登录和使用本应用</p>
                <Button
                  onClick={() => window.location.reload()}
                  className="gradient-button w-full text-lg"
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
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#f8f6ff] via-[#f4efff] to-[#e9e6ff] p-4">
      <div className="mb-8">
        <div className="w-16 h-16 bg-gradient-to-tr from-purple-400 to-purple-500 rounded-full flex items-center justify-center mx-auto shadow-lg hover-scale">
          <div className="w-8 h-8 bg-white rounded-lg shadow" />
        </div>
        <div className="mt-3 text-center">
          <div className="text-2xl font-black purple-gradient-text tracking-wide mb-1">神作助手</div>
          <span className="text-xs text-purple-500 font-semibold rounded-full px-2 bg-purple-50 shadow-sm">AI小说创作神器</span>
        </div>
      </div>
      <div className="w-full max-w-md">
        {isForgotPassword ? (
          <>
            <h1 className="text-2xl font-bold text-center mb-6">重置密码</h1>
            <Card className="card-3d">
              <CardContent className="pt-8 pb-8">
                {renderForgotPasswordForm()}
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card className="relative card-3d hover-lift border-0 bg-white/80 shadow-2xl transition-all duration-300">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-2 bg-gradient-to-r from-purple-100 to-purple-50 border-0 rounded-[0.6rem] shadow-inner mb-2">
                  <TabsTrigger value="login" className="font-semibold text-purple-700 data-[state=active]:bg-white data-[state=active]:shadow button-3d">登录</TabsTrigger>
                  <TabsTrigger value="register" className="font-semibold text-purple-700 data-[state=active]:bg-white data-[state=active]:shadow button-3d">注册</TabsTrigger>
                </TabsList>
                <TabsContent value="login">
                  <h1 className="text-2xl font-bold text-left mb-6 tracking-tight">欢迎登录</h1>
                  <form onSubmit={handleSignIn} className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">邮箱地址</label>
                      <Input
                        type="email"
                        placeholder="请输入邮箱"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-12 input-3d"
                      />
                    </div>
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">密码</label>
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="请输入密码"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="h-12 pr-12 input-3d"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-8 transform -translate-y-1/2 text-gray-400 hover:text-purple-500 transition"
                        aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <Button
                      type="submit"
                      className="w-full h-12 text-lg font-semibold gradient-button"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          登录中...
                        </>
                      ) : '登录'}
                    </Button>
                  </form>
                  <div className="flex justify-between items-center mt-4">
                    <Button
                      variant="link"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-sm text-purple-400 hover:text-purple-700"
                    >
                      忘记密码?
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setActiveTab('register')}
                      className="text-sm text-gray-400 hover:text-purple-700"
                    >
                      注册新账号
                    </Button>
                  </div>
                </TabsContent>
                <TabsContent value="register">
                  <h1 className="text-2xl font-bold text-left mb-6 tracking-tight">注册新账号</h1>
                  <form onSubmit={handleSignUp} className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">邮箱地址</label>
                      <Input
                        type="email"
                        placeholder="请输入邮箱"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-12 input-3d"
                      />
                      <p className="text-xs text-gray-400 mt-1">支持QQ邮箱、163邮箱、126邮箱等主流邮箱</p>
                    </div>
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">密码</label>
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="请设置登录密码"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="h-12 pr-12 input-3d"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-8 transform -translate-y-1/2 text-gray-400 hover:text-purple-500 transition"
                        aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                      <p className="text-xs text-gray-400 mt-1">密码长度不能少于6位</p>
                    </div>
                    <Button
                      type="submit"
                      className="w-full h-12 text-lg font-semibold gradient-button"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          注册中...
                        </>
                      ) : '注册'}
                    </Button>
                    <p className="text-xs text-gray-400 text-center mt-3">注册即视为同意我们的服务条款和隐私政策</p>
                  </form>
                  <div className="flex justify-end items-center mt-3">
                    <Button
                      variant="ghost"
                      onClick={() => setActiveTab('login')}
                      className="text-sm text-gray-400 hover:text-purple-700"
                    >
                      返回登录
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
