
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Loader2, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const Login = () => {
  const { login, isAuthenticated, sendOtp, isLoading } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpSent, setOtpSent] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/chat');
    }
  }, [isAuthenticated, navigate]);

  // SMS code countdown
  useEffect(() => {
    if (countdown <= 0) return;
    
    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendCode = async () => {
    if (!phone || phone.length !== 11 || !/^1[3-9]\d{9}$/.test(phone)) {
      toast.error('请输入有效的手机号码');
      return;
    }
    
    setIsSendingCode(true);
    
    try {
      const success = await sendOtp(phone);
      if (success) {
        setOtpSent(true);
        setCountdown(60);
        // Focus on the OTP input
        setTimeout(() => {
          document.getElementById('otp-input')?.focus();
        }, 100);
      }
    } catch (error) {
      console.error('Failed to send OTP:', error);
    } finally {
      setIsSendingCode(false);
    }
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
      await login(phone, code);
      navigate('/chat');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsVerifying(false);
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
            <CardTitle>欢迎使用</CardTitle>
            <CardDescription>请使用手机号码登录或注册</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-medium">手机号码</label>
                <div className="flex space-x-2">
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="请输入手机号码"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={otpSent && countdown > 0}
                  />
                  <Button 
                    variant="outline" 
                    onClick={handleSendCode} 
                    disabled={countdown > 0 || isSendingCode || isLoading}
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
              </div>
              
              {otpSent && (
                <div className="space-y-2">
                  <label htmlFor="otp-input" className="text-sm font-medium">验证码</label>
                  <div className="flex justify-center py-2">
                    <InputOTP
                      id="otp-input"
                      value={code}
                      onChange={setCode}
                      maxLength={6}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <p className="text-xs text-center text-muted-foreground mt-1">
                    请输入发送到您手机的6位验证码
                  </p>
                </div>
              )}
              
              <Button 
                className="w-full mt-4" 
                onClick={handlePhoneLogin}
                disabled={isVerifying || !otpSent || code.length !== 6 || isLoading}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    验证中...
                  </>
                ) : (
                  <>
                    <KeyRound className="mr-2 h-4 w-4" />
                    登录 / 注册
                  </>
                )}
              </Button>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-xs text-muted-foreground">
              登录即表示您同意我们的服务条款和隐私政策
            </p>
          </CardFooter>
        </Card>
        
        <div className="mt-4 text-center text-sm text-muted-foreground">
          <p>在真实环境中，验证码将通过短信发送。</p>
          <p>为了测试，请在Supabase控制台中检查验证码。</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
