import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { PasswordChangeForm } from '@/components/profile/PasswordChangeForm';
import { TokenUsageStats } from '@/components/profile/TokenUsageStats';
import { User, Lock, CreditCard, Award, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MembershipPlans } from '@/components/membership/MembershipPlans';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';

export default function Profile() {
  const { user } = useAuth();
  const [showMembershipPlans, setShowMembershipPlans] = useState(false);

  // 获取会员等级显示名称
  const getMembershipTierName = () => {
    const tierNames: Record<string, string> = {
      'entry': '入门会员',
      'standard': '标准会员',
      'pro': '专业会员',
      'flagship': '旗舰会员'
    };
    return tierNames[user?.membershipTier || ''] || '未开通';
  };

  // 格式化存储空间
  const formatStorage = (bytes: number): string => {
    if (bytes === 0) return '无';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)}MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)}GB`;
  };

  // 格式化token额度
  const formatTokenLimit = (limit: number): string => {
    if (limit >= 10000) {
      return `${(limit / 10000).toFixed(0)}万`;
    }
    return limit.toLocaleString();
  };

  return (
    <V2Layout>
      <div className="container mx-auto px-3 sm:px-6 py-4 sm:py-8 max-w-4xl">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">个人中心</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2">管理您的个人信息和账户设置</p>
        </div>

        {/* 会员信息卡片 */}
        <Card className="mb-6 sm:mb-8 bg-gradient-to-br from-primary/10 via-background to-background border-primary/20">
          <CardHeader className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                <div>
                  <CardTitle className="text-xl sm:text-2xl">会员信息</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">您当前的会员状态和配额</CardDescription>
                </div>
              </div>
              <Button 
                onClick={() => setShowMembershipPlans(true)}
                className="gap-2 w-full sm:w-auto"
                size="default"
              >
                <CreditCard className="w-4 h-4" />
                充值会员
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              <div className="space-y-1.5 sm:space-y-2">
                <p className="text-xs sm:text-sm text-muted-foreground">会员等级</p>
                <div className="flex items-center gap-2">
                  <Badge variant={user?.membershipTier ? "default" : "secondary"} className="text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1">
                    {getMembershipTierName()}
                  </Badge>
                </div>
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <p className="text-xs sm:text-sm text-muted-foreground">Token配额</p>
                <p className="text-lg sm:text-2xl font-bold text-primary">
                  {formatTokenLimit(user?.wordsQuota || 0)}
                </p>
              </div>
              <div className="space-y-1.5 sm:space-y-2 col-span-2 md:col-span-1">
                <p className="text-xs sm:text-sm text-muted-foreground">云端存储</p>
                <p className="text-base sm:text-xl font-semibold">
                  {formatStorage(user?.storageUsed || 0)} / {formatStorage(user?.storageQuota || 0)}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">用户编码</p>
                <p className="text-xl font-mono font-semibold">
                  {user?.userCode || '暂无'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="profile" className="gap-2">
              <User className="w-4 h-4" />
              个人资料
            </TabsTrigger>
            <TabsTrigger value="password" className="gap-2">
              <Lock className="w-4 h-4" />
              修改密码
            </TabsTrigger>
            <TabsTrigger value="usage" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              使用统计
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>个人资料</CardTitle>
                <CardDescription>
                  更新您的个人信息
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProfileForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="password">
            <Card>
              <CardHeader>
                <CardTitle>修改密码</CardTitle>
                <CardDescription>
                  设置一个新的安全密码
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PasswordChangeForm isPasswordReset={false} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="usage">
            <TokenUsageStats />
          </TabsContent>
        </Tabs>

        {/* 会员计划弹窗 */}
        <MembershipPlans 
          open={showMembershipPlans} 
          onOpenChange={setShowMembershipPlans}
        />
      </div>
    </V2Layout>
  );
}
