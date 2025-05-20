
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(navigator.onLine);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      toast.error('请输入新密码和确认密码');
      return;
    }
    
    if (password.length < 6) {
      toast.error('密码长度不能少于6位');
      return;
    }
    
    if (password !== confirmPassword) {
      toast.error('两次输入的密码不一致');
      return;
    }
    
    if (!networkStatus) {
      toast.error('网络连接不可用，请检查您的网络设置');
      return;
    }
    
    setIsProcessing(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      
      if (error) {
        console.error('重置密码错误:', error);
        if (error.message.includes('Token expired')) {
          toast.error('重置链接已过期，请重新请求密码重置');
          setTimeout(() => navigate('/forgot-password'), 2000);
        } else {
          toast.error('密码重置失败: ' + error.message);
        }
      } else {
        setIsComplete(true);
        toast.success('密码已成功重置');
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (error) {
      console.error('重置密码错误:', error);
      toast.error('密码重置失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };

  // 显示网络错误
  if (!networkStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md p-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <h2 className="text-2xl font-semibold text-red-600 mb-4">网络连接已断开</h2>
                <p className="text-gray-600 mb-6">您必须保持网络连接才能重置密码</p>
                <Button 
                  onClick={() => window.location.reload()}
                  className="bg-blue-500 hover:bg-blue-600 w-full"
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
        <h1 className="text-2xl font-semibold text-center mb-6">设置新密码</h1>
        <Card>
          <CardContent className="pt-6">
            {!isComplete ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4">
                  <p className="text-gray-600 mb-4">请输入您的新密码</p>
                  <div className="space-y-2 relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="新密码"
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
                  
                  <div className="space-y-2 relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="确认密码"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="h-12 pr-10"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-blue-500 hover:bg-blue-600 mt-4"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      处理中...
                    </>
                  ) : '重设密码'}
                </Button>
              </form>
            ) : (
              <div className="py-6 text-center">
                <div className="mb-4 bg-green-50 p-4 rounded-md">
                  <p className="text-green-600">您的密码已成功重置</p>
                  <p className="text-green-600 mt-2">即将跳转至登录页面...</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
