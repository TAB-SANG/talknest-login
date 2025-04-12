
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { PasswordChangeForm } from '@/components/profile/PasswordChangeForm';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { MembershipPlans } from '@/components/membership/MembershipPlans';
import { ChevronLeft, CreditCard, LogOut, Percent, Tag, User, UserPlus } from 'lucide-react';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Profile = () => {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [membershipDialogOpen, setMembershipDialogOpen] = useState(false);
  
  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isLoading, isAuthenticated, navigate]);
  
  const formatDate = (date?: Date) => {
    if (!date) return '未设置';
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  const getMembershipName = (tier?: string) => {
    switch(tier) {
      case 'basic': return '基础会员';
      case 'premium': return '高级会员';
      case 'ultimate': return '旗舰会员';
      default: return '免费用户';
    }
  };
  
  // Calculate words usage percentage
  const getWordsUsagePercentage = () => {
    if (!user?.wordsQuota || user.wordsQuota <= 0) return 0;
    
    // 假设已经使用了30%的额度
    // 在实际应用中，这应该从后端获取真实的使用数据
    return 30;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSwitchAccount = async () => {
    await logout();
    navigate('/login');
  };
  
  const handleBack = () => {
    navigate('/');
  };
  
  if (isLoading || !user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8 px-4">
      {/* 添加返回按钮 */}
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleBack}
          className="mr-2 hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label="返回"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">个人中心</h1>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3">
        {/* 左侧: 会员信息 */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                会员状态
              </CardTitle>
              <CardDescription>
                管理您的会员方案
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">当前状态</p>
                  <p className="text-sm text-muted-foreground">
                    {user.isVip ? getMembershipName(user.membershipTier) : '免费用户'}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm ${
                  user.isVip ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                }`}>
                  {user.isVip ? '已激活' : '未激活'}
                </div>
              </div>
              
              {user.isVip && user.vipExpiry && (
                <>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">到期时间</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(user.vipExpiry)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-primary" />
                        <p className="font-medium">字数使用情况</p>
                      </div>
                      <span className="text-sm font-medium">
                        {getWordsUsagePercentage()}%
                      </span>
                    </div>
                    <Progress value={getWordsUsagePercentage()} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      剩余字数: {Math.round(user.wordsQuota ? user.wordsQuota * (1 - getWordsUsagePercentage() / 100) : 0).toLocaleString()} 字
                    </p>
                  </div>
                </>
              )}
              
              <Dialog open={membershipDialogOpen} onOpenChange={setMembershipDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full" variant={user.isVip ? "outline" : "default"}>
                    {user.isVip ? '升级会员' : '成为会员'}
                  </Button>
                </DialogTrigger>
                <MembershipPlans open={membershipDialogOpen} onOpenChange={setMembershipDialogOpen} />
              </Dialog>
            </CardContent>
          </Card>
          
          {/* 优惠信息 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" />
                优惠信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                <h4 className="font-medium mb-2">连续订阅优惠</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex gap-2 items-baseline">
                    <span className="text-primary text-lg">•</span>
                    <span>高级会员包含并覆盖基础会员所有功能</span>
                  </li>
                  <li className="flex gap-2 items-baseline">
                    <span className="text-primary text-lg">•</span>
                    <span>旗舰会员包含并覆盖前两档所有功能</span>
                  </li>
                  <li className="flex gap-2 items-baseline">
                    <span className="text-primary text-lg">•</span>
                    <span>连续订阅可额外享受5%优惠</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* 账号操作 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                账号操作
              </CardTitle>
              <CardDescription>
                管理您的登录状态
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="w-full flex items-center gap-2 text-destructive">
                    <LogOut className="h-4 w-4" />
                    退出登录
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>确认退出登录</AlertDialogTitle>
                    <AlertDialogDescription>
                      您确定要退出当前账号吗？退出后需要重新登录才能使用完整功能。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction onClick={handleLogout}>
                      确认退出
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button 
                variant="outline" 
                className="w-full flex items-center gap-2"
                onClick={handleSwitchAccount}
              >
                <UserPlus className="h-4 w-4" />
                切换账号
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {/* 右侧: 个人资料设置 */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>账号设置</CardTitle>
              <CardDescription>
                管理您的个人信息和账户安全设置
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    个人资料
                  </TabsTrigger>
                  <TabsTrigger value="security" className="flex items-center gap-2">
                    密码安全
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="profile">
                  <ProfileForm />
                </TabsContent>
                <TabsContent value="security">
                  <PasswordChangeForm />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="flex justify-center mt-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/chat')}
        >
          返回聊天
        </Button>
      </div>
    </div>
  );
};

export default Profile;
