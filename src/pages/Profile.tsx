
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { PasswordChangeForm } from '@/components/profile/PasswordChangeForm';
import { MembershipPlans } from '@/components/membership/MembershipPlans';
import { CharacterUsageDisplay } from '@/components/CharacterUsageDisplay';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CreditCard, Shield, Lock, User, ArrowRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth'; // Use the correct hook path
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { TooltipProvider } from '@/components/ui/tooltip';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function Profile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMembershipOpen, setIsMembershipOpen] = useState(false);
  
  const handleBack = () => {
    navigate('/');
  };

  // Clean up any timeouts when component unmounts
  useEffect(() => {
    return () => {
      // This will clean up any timeouts created in child components
      const highestTimeoutId = setTimeout(() => {}, 0);
      for (let i = 0; i < highestTimeoutId; i++) {
        clearTimeout(i);
      }
    };
  }, []);
  
  return (
    <TooltipProvider>
      <ErrorBoundary fallback={<div className="p-6 text-center">出现了问题，请刷新页面重试</div>}>
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 pb-20">
          <div className="absolute top-0 right-0 w-full h-64 bg-primary/10 -z-10 overflow-hidden rounded-b-[30%] shadow-inner" />
          
          <div className="container max-w-6xl py-10 space-y-8 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <Button 
                variant="ghost" 
                className="flex items-center gap-1 hover:bg-white/20 transition-all" 
                onClick={handleBack}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>返回</span>
              </Button>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-700 bg-clip-text text-transparent [text-shadow:0_4px_8px_rgba(155,135,245,0.2)]">
                个人中心
              </h1>
              <div className="w-[100px]"></div>
            </div>
            
            <div className="relative">
              {user?.isVip && (
                <div className="absolute -top-12 right-4 md:right-10">
                  <div className="bg-gradient-to-r from-primary-400 to-primary-600 text-white px-4 py-1 rounded-b-lg shadow-lg flex items-center gap-2 animate-float">
                    <Shield className="h-4 w-4" />
                    <span className="text-sm font-medium">{user?.membershipTier === 'premium' ? '高级会员' : 
                      user?.membershipTier === 'ultimate' ? '旗舰会员' : '基础会员'}</span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <Tabs defaultValue="profile" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 p-1 rounded-xl bg-white/80 backdrop-blur-sm shadow-md border border-white/20">
                    <TabsTrigger value="profile" className="rounded-lg data-[state=active]:shadow-md flex items-center gap-2">
                      <User className="h-4 w-4" />
                      个人资料
                    </TabsTrigger>
                    <TabsTrigger value="security" className="rounded-lg data-[state=active]:shadow-md flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      账号安全
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="profile" className="mt-6">
                    <Card className="overflow-hidden border-none shadow-xl bg-white backdrop-blur-md">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/30 via-primary to-primary/30"></div>
                      <CardHeader className="bg-gradient-to-b from-primary/5 to-transparent pb-6 border-b border-primary/10">
                        <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
                          <User className="h-5 w-5 text-primary" />
                          个人资料
                        </CardTitle>
                        <CardDescription>管理您的个人资料信息</CardDescription>
                      </CardHeader>
                      <CardContent className="p-6">
                        <ProfileForm />
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="security" className="mt-6">
                    <Card className="overflow-hidden border-none shadow-xl bg-white backdrop-blur-md">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/30 via-primary to-primary/30"></div>
                      <CardHeader className="bg-gradient-to-b from-primary/5 to-transparent pb-6 border-b border-primary/10">
                        <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
                          <Lock className="h-5 w-5 text-primary" />
                          修改密码
                        </CardTitle>
                        <CardDescription>更新您的登录凭据，保障账户安全</CardDescription>
                      </CardHeader>
                      <CardContent className="p-6">
                        <PasswordChangeForm />
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
              
              <div className="space-y-6">
                <Card className="border-none overflow-hidden shadow-xl bg-white backdrop-blur-md relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/30 via-primary to-primary/30"></div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                  <CardHeader className="pb-0 bg-gradient-to-br from-primary/10 to-transparent border-b border-primary/10">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-primary" />
                      会员中心
                    </CardTitle>
                    <CardDescription className="text-sm">
                      升级到会员计划，解锁更强大的AI生成能力
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-5">
                    <CharacterUsageDisplay />
                    
                    <div className="mt-6">
                      <Button 
                        className="w-full bg-gradient-to-r from-primary to-primary-800 hover:from-primary-600 hover:to-primary-900 shadow-lg hover:shadow-xl transition-all duration-300 hover:translate-y-[-1px] text-white font-medium"
                        onClick={() => setIsMembershipOpen(true)}
                      >
                        <CreditCard className="mr-2 h-4 w-4" />
                        升级会员
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                <div className="grid grid-cols-1 gap-4">
                  <HoverCard>
                    <HoverCardTrigger asChild>
                      <Card className="border-none shadow-lg bg-white hover:shadow-xl transition-all duration-300 hover:translate-y-[-2px] cursor-pointer">
                        <CardContent className="p-4 flex items-center gap-3 justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-400/80 to-primary-600 flex items-center justify-center shadow-md">
                              <Shield className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-800">会员专享功能</h3>
                              <p className="text-xs text-muted-foreground">解锁高级AI写作能力</p>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-primary/70" />
                        </CardContent>
                      </Card>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-80 p-4 shadow-2xl border-none bg-white">
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-800 border-b pb-2 mb-2">会员专享能力</h4>
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5">
                            <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-primary"></div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">定制专属AI写作风格</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5">
                            <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-primary"></div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">更长篇幅，更智能的情节构建</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5">
                            <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-primary"></div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">优先处理队列，无需等待</p>
                        </div>
                      </div>
                    </HoverCardContent>
                  </HoverCard>
                  
                  <Card className="border-none shadow-lg bg-white hover:shadow-xl transition-all duration-300 hover:translate-y-[-2px]">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-300/60 to-primary-500/60 flex items-center justify-center shadow-md">
                        <CreditCard className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-800">安全支付</h3>
                        <p className="text-xs text-muted-foreground">银联/支付宝/微信支付</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
            
            <MembershipPlans 
              open={isMembershipOpen}
              onOpenChange={setIsMembershipOpen}
            />
          </div>
        </div>
      </ErrorBoundary>
    </TooltipProvider>
  );
}
