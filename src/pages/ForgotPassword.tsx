
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('请输入邮箱地址');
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-4">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-purple-600">重置密码</CardTitle>
            <CardDescription>
              {!isComplete 
                ? '输入您的邮箱，我们将发送重置密码的链接' 
                : '重置密码链接已发送'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isComplete ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">邮箱</label>
                  <Input
                    type="email"
                    placeholder="请输入邮箱"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-purple-600 hover:bg-purple-700"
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
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button 
              variant="link" 
              onClick={() => navigate('/login')}
              className="flex items-center"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回登录页
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
