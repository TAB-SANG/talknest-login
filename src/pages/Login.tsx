
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { QrCode, Smartphone, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const Login = () => {
  const { login, isAuthenticated, verifyWeChatLogin } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [qrCodeExpiry, setQrCodeExpiry] = useState<Date | null>(null);
  const [qrCodeStatus, setQrCodeStatus] = useState<'valid' | 'expired' | 'scanning'>('valid');
  const [qrCodeToken, setQrCodeToken] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chat');
    }
  }, [isAuthenticated, navigate]);

  // Generate QR code and token
  useEffect(() => {
    generateQRCode();
  }, []);

  // QR code expiry countdown
  useEffect(() => {
    if (!qrCodeExpiry) return;
    
    const interval = setInterval(() => {
      const now = new Date();
      if (qrCodeExpiry < now) {
        setQrCodeStatus('expired');
        clearInterval(interval);
      } else if (qrCodeStatus === 'scanning') {
        // Don't update if scanning
      } else {
        setQrCodeStatus('valid');
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [qrCodeExpiry, qrCodeStatus]);

  // SMS code countdown
  useEffect(() => {
    if (countdown <= 0) return;
    
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [countdown]);

  const generateQRCode = () => {
    // Generate random token for QR code
    const token = 'wx-' + Math.random().toString(36).substring(2, 15);
    setQrCodeToken(token);
    
    // Set expiry to 2 minutes from now
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 2);
    setQrCodeExpiry(expiry);
    setQrCodeStatus('valid');

    // Simulate polling for QR code status
    simulateQRCodeScanning(token);
  };

  const simulateQRCodeScanning = (token: string) => {
    // This simulates a user scanning the QR code after a random delay
    const scanDelay = 5000 + Math.random() * 15000; // Random delay between 5-20 seconds
    
    setTimeout(() => {
      if (qrCodeStatus !== 'expired') {
        setQrCodeStatus('scanning');
        
        // Simulate verification taking some time
        setTimeout(async () => {
          if (qrCodeStatus === 'scanning') {
            const success = await verifyWeChatLogin(token);
            if (success) {
              navigate('/chat');
            } else {
              setQrCodeStatus('valid');
            }
          }
        }, 3000);
      }
    }, scanDelay);
  };

  const handleSendCode = () => {
    if (!phone || phone.length !== 11 || !/^1[3-9]\d{9}$/.test(phone)) {
      toast.error('请输入有效的手机号码');
      return;
    }
    
    setIsSendingCode(true);
    
    // Mock sending verification code
    setTimeout(() => {
      setIsSendingCode(false);
      setCountdown(60);
      toast.success('验证码已发送至您的手机');
      // In a real app, this would send an actual SMS
    }, 1500);
  };

  const handlePhoneLogin = async () => {
    if (!phone || phone.length !== 11) {
      toast.error('请输入有效的手机号码');
      return;
    }
    
    if (!code || code.length !== 6) {
      toast.error('请输入6位验证码');
      return;
    }
    
    setIsVerifying(true);
    
    try {
      // Simulate verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, verify the code against an API
      if (code === '123456') {
        await login(phone);
        navigate('/chat');
      } else {
        toast.error('验证码错误，请重试');
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  const renderQRCodeContent = () => {
    if (qrCodeStatus === 'expired') {
      return (
        <div className="text-center">
          <div className="bg-muted rounded-lg p-8 mb-4 max-w-xs mx-auto">
            <QrCode className="w-32 h-32 text-muted-foreground/50 mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-background/80 px-3 py-1 rounded text-sm font-medium">
                已过期
              </div>
            </div>
          </div>
          <p className="text-muted-foreground mb-4">二维码已过期</p>
          <Button onClick={generateQRCode}>刷新二维码</Button>
        </div>
      );
    }
    
    if (qrCodeStatus === 'scanning') {
      return (
        <div className="text-center">
          <div className="relative bg-muted rounded-lg p-8 mb-4 max-w-xs mx-auto">
            <QrCode className="w-32 h-32 text-primary/30 mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-center gap-2 bg-background/80 px-3 py-1 rounded text-sm font-medium">
                <Loader2 className="h-4 w-4 animate-spin" />
                扫描中
              </div>
            </div>
          </div>
          <p className="text-primary mb-4">微信扫码已确认，正在登录...</p>
        </div>
      );
    }
    
    return (
      <div className="text-center">
        <div className="bg-muted rounded-lg p-8 mb-4 max-w-xs mx-auto">
          <QrCode className="w-32 h-32 text-primary mx-auto" />
        </div>
        <p className="text-muted-foreground mb-2">请使用微信扫一扫登录</p>
        {qrCodeExpiry && (
          <p className="text-xs text-muted-foreground">
            二维码有效期：{Math.max(0, Math.floor((qrCodeExpiry.getTime() - new Date().getTime()) / 1000))}秒
          </p>
        )}
      </div>
    );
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
            <CardTitle>欢迎使用</CardTitle>
            <CardDescription>请选择登录方式继续</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="wechat" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="wechat">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-4 w-4" />
                    <span>微信登录</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger value="phone">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    <span>手机登录</span>
                  </div>
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="wechat" className="min-h-[280px] flex items-center justify-center">
                {renderQRCodeContent()}
              </TabsContent>
              
              <TabsContent value="phone">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="phone" className="text-sm font-medium">手机号码</label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="请输入手机号码"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="code" className="text-sm font-medium">验证码</label>
                    <div className="flex space-x-2">
                      <Input
                        id="code"
                        type="text"
                        placeholder="请输入验证码"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        maxLength={6}
                      />
                      <Button 
                        variant="outline" 
                        onClick={handleSendCode} 
                        disabled={countdown > 0 || isSendingCode}
                        className="whitespace-nowrap min-w-[105px]"
                      >
                        {isSendingCode ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : countdown > 0 ? (
                          `${countdown}秒后重试`
                        ) : (
                          '获取验证码'
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      提示: 使用 "123456" 作为演示验证码
                    </p>
                  </div>
                  
                  <Button 
                    className="w-full" 
                    onClick={handlePhoneLogin}
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        验证中...
                      </>
                    ) : (
                      '登录 / 注册'
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-xs text-muted-foreground">
              登录即表示您同意我们的服务条款和隐私政策
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Login;
