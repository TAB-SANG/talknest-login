import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { PasswordChangeForm } from '@/components/profile/PasswordChangeForm';
import { MembershipPlans } from '@/components/membership/MembershipPlans';
import { CharacterUsageDisplay } from '@/components/CharacterUsageDisplay';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, CreditCard, Shield, Lock, LogOut, CheckCircle2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

export default function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [isMembershipOpen, setIsMembershipOpen] = useState(false);
  const [isPasswordReset, setIsPasswordReset] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  
  // 检查支付成功状态
  useEffect(() => {
    const paymentState = location.state as any;
    if (paymentState?.paymentSuccess) {
      setShowPaymentSuccess(true);
      const { membershipTier, amount } = paymentState;
      
      if (membershipTier === 'test') {
        toast.success(`测试套餐购买成功！已为您增加5000字符额度`, {
          duration: 5000,
        });
      } else {
        toast.success(`会员开通成功！欢迎成为${getMembershipName(membershipTier)}`, {
          duration: 5000,
        });
      }
      
      // 清除状态，避免刷新页面时重复显示
      window.history.replaceState({}, document.title, window.location.pathname);
      
      // 3秒后隐藏成功提示
      setTimeout(() => {
        setShowPaymentSuccess(false);
      }, 3000);
    }
  }, [location.state]);

  // 获取会员方案名称
  const getMembershipName = (tier: string): string => {
    const names = {
      'test': '测试套餐',
      'basic': '基础会员',
      'premium': '高级会员',
      'ultimate': '旗舰会员'
    };
    return names[tier as keyof typeof names] || tier;
  };
  
  // 检查URL中是否有密码重置令牌
  useEffect(() => {
    // 检查URL中是否有#access_token参数（Supabase重置密码后的回调格式）
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    const type = hashParams.get('type');
    
    if (accessToken && type === 'recovery') {
      setIsPasswordReset(true);
      setActiveTab('security');
      toast.info('请设置您的新密码');
      
      // 清除URL中的参数，但保留当前路径
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location]);
  
  const handleBack = () => {
    navigate('/dashboard');
  };
  
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('退出登录失败:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };
  
  return (
    <div className="container max-w-6xl py-10 space-y-8">
      {/* 支付成功提示 */}
      {showPaymentSuccess && (
        <Alert className="border-green-500 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700">
            <div className="flex items-center justify-between">
              <span>🎉 支付成功！您的账户已更新</span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowPaymentSuccess(false)}
                className="text-green-600 hover:text-green-700"
              >
                ✕
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex items-center justify-between mb-6">
        <Button 
          variant="ghost" 
          className="flex items-center gap-1" 
          onClick={handleBack}
        >
          <ChevronLeft className="h-4 w-4" />
          <span>返回</span>
        </Button>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">个人中心</h1>
        <div className="w-[100px]"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                个人资料
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                账号安全
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile" className="mt-6">
              <Card className="border-none shadow-md bg-gradient-to-b from-card to-background">
                <CardHeader>
                  <CardTitle className="text-xl">个人资料</CardTitle>
                  <CardDescription>管理您的个人资料信息</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProfileForm />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="security" className="mt-6">
              <Card className="border-none shadow-md bg-gradient-to-b from-card to-background">
                <CardHeader>
                  <CardTitle className="text-xl">修改密码</CardTitle>
                  <CardDescription>更新您的登录凭据，保障账户安全</CardDescription>
                </CardHeader>
                <CardContent>
                  <PasswordChangeForm isPasswordReset={isPasswordReset} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          {/* 退出登录按钮 */}
          <div className="mt-8">
            <Button 
              variant="outline"
              className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive flex items-center gap-2"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? "正在退出..." : "退出登录"}
            </Button>
          </div>
        </div>
        
        <div className="space-y-6">
          <Card className="border-none shadow-md overflow-hidden bg-gradient-to-b from-card to-background">
            <CardHeader className="pb-2 bg-gradient-to-r from-primary/10 to-primary/5">
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                会员中心
              </CardTitle>
              <CardDescription>
                升级到会员计划，获取更多AI生成能力
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <CharacterUsageDisplay />
              
              <div className="mt-6">
                <Button 
                  className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-md transition-all duration-300 hover:shadow-lg"
                  onClick={() => setIsMembershipOpen(true)}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  升级会员
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-md bg-gradient-to-r from-primary/10 to-background p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">会员专享功能</h3>
                <p className="text-sm text-muted-foreground">解锁更多AI写作功能</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
      
      <MembershipPlans 
        open={isMembershipOpen}
        onOpenChange={setIsMembershipOpen}
      />
    </div>
  );
}
