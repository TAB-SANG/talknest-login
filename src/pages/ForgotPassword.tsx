
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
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
    
    if (!email) {
      toast.error('请输入邮箱地址');
      return;
    }
    
    if (!networkStatus) {
      toast.error('网络连接不可用，请检查您的网络设置');
      return;
    }
    
    setIsProcessing(true);
    try {
      const success = await resetPassword(email);
      if (success) {
        setIsComplete(true);
      }
    } catch (error) {
      console.error('重置密码错误:', error);
      toast.error('发送重置密码邮件失败，请重试');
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
        <h1 className="text-2xl font-semibold text-center mb-6">重置密码</h1>
        <Card>
          <CardContent className="pt-6">
            {!isComplete ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <p className="text-gray-600 mb-4">请输入您的邮箱地址，我们将发送重置密码的链接</p>
                  <Input
                    type="email"
                    placeholder="邮箱地址"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-blue-500 hover:bg-blue-600 mt-2"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      发送中...
                    </>
                  ) : '发送重置链接'}
                </Button>
              </form>
            ) : (
              <div className="py-6 text-center">
                <div className="mb-4 bg-green-50 p-4 rounded-md">
                  <p className="text-green-600">重置密码链接已发送至您的邮箱。</p>
                  <p className="text-green-600 mt-2">请检查您的邮箱，包括垃圾邮件文件夹。</p>
                </div>
                <p className="text-sm text-gray-500 mt-4">
                  链接有效期为24小时。如未收到邮件，请检查垃圾邮件或重试。
                </p>
              </div>
            )}
            <div className="mt-6 text-center">
              <Button 
                variant="link" 
                onClick={() => navigate('/login')}
                className="flex items-center text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回登录页
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
