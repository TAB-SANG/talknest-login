
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/';
  
  const { user, login, signup, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(navigator.onLine);
  const [activeTab, setActiveTab] = useState('login');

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

  // 如果用户已登录，重定向到之前想要访问的页面
  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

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
      navigate(from, { replace: true });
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  // 显示网络错误
  if (!networkStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md p-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <h2 className="text-2xl font-semibold text-red-600 mb-4">网络连接已断开</h2>
                <p className="text-gray-600 mb-6">您必须保持网络连接才能登录和使用本应用</p>
                <Button 
                  onClick={() => window.location.reload()}
                  className="bg-purple-600 hover:bg-purple-700 w-full"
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
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="mb-8">
        <div className="w-12 h-12 bg-black rounded flex items-center justify-center mx-auto">
          <div className="w-6 h-6 bg-white rounded-sm relative left-1"></div>
        </div>
      </div>
      
      <div className="w-full max-w-md">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="hidden">
            <TabsTrigger value="login">登录</TabsTrigger>
            <TabsTrigger value="register">注册</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <h1 className="text-2xl font-semibold text-center mb-6">登录</h1>
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="邮箱地址"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12"
                    />
                  </div>
                  <div className="space-y-2 relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="密码"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 pr-10"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-blue-500 hover:bg-blue-600 mt-2"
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
                <div className="mt-4 text-center">
                  <Link to="/forgot-password" className="text-sm text-gray-500 hover:text-gray-700">
                    忘记密码?
                  </Link>
                </div>
                <div className="mt-8 text-center">
                  <p className="text-gray-600 mb-4">还没有账号?</p>
                  <Button 
                    variant="outline"
                    onClick={() => setActiveTab('register')}
                    className="w-full border-gray-300"
                  >
                    创建新账号
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="register">
            <h1 className="text-2xl font-semibold text-center mb-6">注册新账号</h1>
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="邮箱地址"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12"
                    />
                    <p className="text-xs text-gray-500">支持QQ邮箱、163邮箱、126邮箱等中国常用邮箱</p>
                  </div>
                  <div className="space-y-2 relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="密码"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 pr-10"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                    <p className="text-xs text-gray-500">密码长度不能少于6位</p>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-blue-500 hover:bg-blue-600 mt-2"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        注册中...
                      </>
                    ) : '注册'}
                  </Button>
                  <p className="text-xs text-center text-gray-500 mt-2">
                    注册即表示您同意我们的服务条款和隐私政策
                  </p>
                </form>
                <div className="mt-8 text-center">
                  <p className="text-gray-600 mb-4">已有账号?</p>
                  <Button 
                    variant="outline"
                    onClick={() => setActiveTab('login')}
                    className="w-full border-gray-300"
                  >
                    返回登录
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Login;
