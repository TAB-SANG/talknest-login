
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { QrCode, Clock, CheckCircle2, XCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface PaymentData {
  orderId: string;
  outTradeNo: string;
  codeUrl: string;
  amount: number;
  membershipTier: string;
  expiresAt: string;
}

const WechatPay = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'paid' | 'expired' | 'cancelled'>('pending');
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [checkCount, setCheckCount] = useState(0);

  // 从URL参数获取支付信息
  useEffect(() => {
    const membershipTier = searchParams.get('tier');
    const amount = searchParams.get('amount');
    const agentCode = searchParams.get('agent');
    const referralCode = searchParams.get('referral');
    
    if (!membershipTier || !amount || !user) {
      toast.error('支付参数错误');
      navigate('/profile');
      return;
    }

    console.log('支付页面参数:', { membershipTier, amount, agentCode, referralCode });
    createWechatOrder(membershipTier, parseFloat(amount), agentCode || '', referralCode || '');
  }, [searchParams, user]);

  // 创建微信支付订单
  const createWechatOrder = async (membershipTier: string, amount: number, agentCode: string, referralCode: string) => {
    try {
      setIsLoading(true);
      
      console.log('创建微信支付订单:', { membershipTier, amount, userId: user?.id, agentCode, referralCode });

      const { data, error } = await supabase.functions.invoke('wechat-pay', {
        body: {
          membershipTier,
          amount,
          userId: user?.id,
          agentCode,
          referralCode
        }
      });

      console.log('微信支付响应:', { data, error });

      if (error) {
        console.error('创建订单失败:', error);
        throw new Error(error.message || '创建订单失败');
      }

      if (!data?.success) {
        console.error('订单创建失败:', data);
        throw new Error(data?.error || '创建订单失败');
      }

      console.log('订单创建成功:', data.data);
      setPaymentData(data.data);
      
      // 生成二维码URL
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(data.data.codeUrl)}`;
      setQrCodeUrl(qrUrl);
      
      // 计算倒计时
      const expiresAt = new Date(data.data.expiresAt);
      const now = new Date();
      const timeLeftMs = expiresAt.getTime() - now.getTime();
      setTimeLeft(Math.max(0, Math.floor(timeLeftMs / 1000)));
      
    } catch (error) {
      console.error('创建微信支付订单失败:', error);
      toast.error(error.message || '创建支付订单失败');
      navigate('/profile');
    } finally {
      setIsLoading(false);
    }
  };

  // 检查支付状态 - 优化版本
  const checkPaymentStatus = async () => {
    if (!paymentData) return;

    try {
      console.log('检查支付状态，订单ID:', paymentData.orderId, '检查次数:', checkCount + 1);
      
      const { data, error } = await supabase.functions.invoke('wechat-status', {
        body: { orderId: paymentData.orderId }
      });

      console.log('支付状态检查响应:', { data, error });

      if (error) {
        console.error('检查支付状态失败:', error);
        return;
      }

      if (data?.success) {
        const status = data.data.status;
        console.log('支付状态:', status);
        
        if (status === 'PAID') {
          setPaymentStatus('paid');
          toast.success('支付成功！正在为您开通会员...', {
            duration: 3000,
          });
          
          // 延迟跳转，让用户看到成功提示
          setTimeout(() => {
            navigate('/profile', { 
              state: { 
                paymentSuccess: true, 
                membershipTier: paymentData.membershipTier,
                amount: paymentData.amount 
              } 
            });
          }, 2000); // 减少延迟时间到2秒
        } else if (status === 'EXPIRED') {
          setPaymentStatus('expired');
          toast.error('订单已过期，请重新支付');
        }
      }
      
      setCheckCount(prev => prev + 1);
    } catch (error) {
      console.error('检查支付状态失败:', error);
    }
  };

  // 优化的倒计时和状态检查
  useEffect(() => {
    if (!paymentData || paymentStatus !== 'pending') return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setPaymentStatus('expired');
          toast.error('支付已超时，请重新发起支付');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [paymentData, paymentStatus]);

  // 独立的支付状态检查
  useEffect(() => {
    if (!paymentData || paymentStatus !== 'pending') return;

    // 立即检查一次
    checkPaymentStatus();

    // 设置定期检查
    const statusCheckInterval = setInterval(() => {
      if (checkCount < 120 && paymentStatus === 'pending') { // 增加最大检查次数
        checkPaymentStatus();
      }
    }, 2000); // 减少检查间隔到2秒，提高响应速度

    return () => {
      clearInterval(statusCheckInterval);
    };
  }, [paymentData, paymentStatus]);

  // 手动检查支付状态
  const handleManualCheck = () => {
    if (paymentStatus === 'pending') {
      checkPaymentStatus();
      toast.info('正在检查支付状态...');
    }
  };

  // 格式化倒计时
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // 获取会员方案名称
  const getMembershipName = (tier: string): string => {
    const names = {
      'trial': '试用会员',
      'test': '测试套餐',
      'basic': '基础会员',
      'premium': '高级会员',
      'ultimate': '旗舰会员'
    };
    return names[tier as keyof typeof names] || tier;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">正在创建支付订单...</p>
        </div>
      </div>
    );
  }

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center p-6">
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">支付订单创建失败</h2>
            <p className="text-muted-foreground mb-4">请稍后重试</p>
            <Button onClick={() => navigate('/profile')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回个人中心
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            返回个人中心
          </Button>
        </div>

        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <QrCode className="h-6 w-6 text-primary" />
              微信扫码支付
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* 订单信息 */}
            <div className="bg-muted/50 rounded-lg p-4">
              <h3 className="font-medium mb-2">订单信息</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">商品</span>
                  <span>{getMembershipName(paymentData?.membershipTier || '')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">金额</span>
                  <span className="font-medium text-primary">¥{paymentData?.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">订单号</span>
                  <span className="font-mono text-xs">{paymentData?.outTradeNo}</span>
                </div>
              </div>
            </div>

            {/* 支付状态 */}
            {paymentStatus === 'pending' && (
              <div className="text-center space-y-4">
                <div className="w-64 h-64 mx-auto bg-white rounded-lg border p-4 flex items-center justify-center">
                  {qrCodeUrl ? (
                    <img 
                      src={qrCodeUrl} 
                      alt="微信支付二维码" 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <QrCode className="h-16 w-16 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">二维码生成中...</p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <p className="text-lg font-medium">请使用微信扫码支付</p>
                  <div className="flex items-center justify-center gap-2 text-orange-600">
                    <Clock className="h-4 w-4" />
                    <span>剩余时间: {formatTime(timeLeft)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    支付完成后页面将自动检测并跳转
                  </p>
                  
                  {/* 手动检查按钮 */}
                  <div className="mt-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleManualCheck}
                      className="text-xs"
                    >
                      手动检查支付状态
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1">
                      已检查 {checkCount} 次，每2秒自动检查
                    </p>
                  </div>
                </div>
              </div>
            )}

            {paymentStatus === 'paid' && (
              <div className="text-center space-y-4">
                <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto animate-pulse" />
                <div>
                  <h3 className="text-xl font-semibold text-green-600 mb-2">支付成功！</h3>
                  <p className="text-muted-foreground">
                    {paymentData.membershipTier === 'test' 
                      ? '测试套餐购买成功，已为您增加200万字符额度' 
                      : '您的会员已激活'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">正在跳转到个人中心...</p>
                </div>
                <div className="w-full bg-primary/20 rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
                </div>
              </div>
            )}

            {paymentStatus === 'expired' && (
              <div className="text-center space-y-4">
                <XCircle className="h-16 w-16 text-destructive mx-auto" />
                <div>
                  <h3 className="text-xl font-semibold text-destructive mb-2">支付已过期</h3>
                  <p className="text-muted-foreground mb-4">请重新发起支付</p>
                  <Button onClick={() => navigate('/profile')}>
                    重新支付
                  </Button>
                </div>
              </div>
            )}

            {/* 帮助信息 */}
            <div className="bg-blue-50 rounded-lg p-4 text-sm">
              <h4 className="font-medium text-blue-700 mb-2">支付说明：</h4>
              <ul className="text-blue-600 space-y-1">
                <li>• 请在30分钟内完成支付</li>
                <li>• 支付完成后系统每2秒自动检测</li>
                <li>• 试用会员每月只能购买一次</li>
                <li>• 如长时间未检测到，可点击手动检查</li>
                <li>• 如遇问题请联系客服</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WechatPay;
