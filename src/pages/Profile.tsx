
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger 
} from '@/components/ui/dialog';
import { Avatar } from '@/components/ui/avatar';
import { 
  ArrowLeft, 
  CreditCard, 
  User, 
  Lock, 
  LogOut,
  Loader2,
  CheckCircle, 
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

const ProfileInfo = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isUpdating, setIsUpdating] = useState(false);
  
  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error('昵称不能为空');
      return;
    }
    
    setIsUpdating(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, this would be an API call to update the user profile
      toast.success('个人资料已更新');
      setIsEditing(false);
    } catch (error) {
      console.error('Update error:', error);
      toast.error('更新失败，请重试');
    } finally {
      setIsUpdating(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>个人资料</CardTitle>
        <CardDescription>管理您的个人信息</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center mb-6">
          <Avatar className="h-24 w-24">
            <img src={user?.avatarUrl} alt={user?.displayName} />
          </Avatar>
        </div>
        
        {isEditing ? (
          <>
            <div className="space-y-2">
              <label htmlFor="displayName" className="text-sm font-medium">昵称</label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">邮箱 (选填)</label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium">手机号码</label>
              <Input
                id="phone"
                value={user?.phone || ''}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">手机号码已绑定，无法修改</p>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-muted-foreground">昵称</span>
              <span>{user?.displayName}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-sm font-medium text-muted-foreground">手机号码</span>
              <span>{user?.phone || '未绑定'}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-sm font-medium text-muted-foreground">邮箱</span>
              <span>{user?.email || '未设置'}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-sm font-medium text-muted-foreground">会员状态</span>
              <span className={user?.isVip ? 'text-amber-500' : ''}>
                {user?.isVip ? '会员用户' : '免费用户'}
              </span>
            </div>
            
            {user?.isVip && user?.vipExpiry && (
              <div className="flex justify-between">
                <span className="text-sm font-medium text-muted-foreground">会员到期时间</span>
                <span>{new Date(user.vipExpiry).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end">
        {isEditing ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isUpdating}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : (
                '保存'
              )}
            </Button>
          </div>
        ) : (
          <Button onClick={() => setIsEditing(true)}>编辑资料</Button>
        )}
      </CardFooter>
    </Card>
  );
};

const VipSubscription = () => {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  
  const PlanCard = ({ 
    title, 
    price, 
    originalPrice,
    duration, 
    features, 
    recommended = false 
  }: { 
    title: string; 
    price: number; 
    originalPrice?: number;
    duration: string; 
    features: string[];
    recommended?: boolean;
  }) => {
    const handleSubscribe = async () => {
      setIsProcessing(true);
      
      try {
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // In a real app, this would integrate with a payment processor
        toast.success('订阅成功，感谢您的支持！');
      } catch (error) {
        console.error('Payment error:', error);
        toast.error('支付失败，请重试');
      } finally {
        setIsProcessing(false);
      }
    };
    
    return (
      <Card className={`relative ${recommended ? 'border-primary' : ''}`}>
        {recommended && (
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground text-xs font-medium py-1 px-3 rounded-full">
            推荐
          </div>
        )}
        
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            <div className="mt-2 flex items-baseline">
              <span className="text-3xl font-bold">¥{price}</span>
              {originalPrice && (
                <span className="ml-2 text-sm text-muted-foreground line-through">
                  ¥{originalPrice}
                </span>
              )}
            </div>
            <div className="text-sm text-muted-foreground mt-1">{duration}</div>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <CheckCircle className="h-4 w-4 text-primary mr-2 mt-0.5" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            variant={recommended ? "default" : "outline"}
            onClick={handleSubscribe}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                处理中...
              </>
            ) : (
              '立即订阅'
            )}
          </Button>
        </CardFooter>
      </Card>
    );
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>会员订阅</CardTitle>
        <CardDescription>升级到会员，享受更多高级功能</CardDescription>
      </CardHeader>
      <CardContent>
        {user?.isVip ? (
          <div className="text-center p-4 space-y-4">
            <div className="bg-amber-50 text-amber-600 p-4 rounded-lg inline-flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              <span className="font-medium">您已是会员用户</span>
            </div>
            
            {user?.vipExpiry && (
              <p>
                会员到期时间: {new Date(user.vipExpiry).toLocaleDateString()}
              </p>
            )}
            
            <div className="mt-4">
              <Button variant="outline">续费会员</Button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            <PlanCard
              title="月度会员"
              price={28}
              originalPrice={38}
              duration="按月付费"
              features={[
                "无限对话次数",
                "优先响应",
                "高级AI模型支持"
              ]}
            />
            
            <PlanCard
              title="季度会员"
              price={78}
              originalPrice={114}
              duration="按季度付费"
              features={[
                "无限对话次数",
                "优先响应",
                "高级AI模型支持",
                "每月10次语音转文字"
              ]}
              recommended
            />
            
            <PlanCard
              title="年度会员"
              price={258}
              originalPrice={456}
              duration="按年付费"
              features={[
                "无限对话次数",
                "优先响应",
                "高级AI模型支持",
                "不限次数语音转文字",
                "文件分析功能"
              ]}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const PasswordChange = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('请填写所有密码字段');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error('两次输入的新密码不一致');
      return;
    }
    
    if (newPassword.length < 8) {
      toast.error('新密码长度不能少于8位');
      return;
    }
    
    setIsUpdating(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, this would be an API call to change the password
      toast.success('密码已成功更新');
      
      // Clear form
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Password change error:', error);
      toast.error('密码更新失败，请重试');
    } finally {
      setIsUpdating(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>修改密码</CardTitle>
        <CardDescription>更新您的账户密码</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="current-password" className="text-sm font-medium">当前密码</label>
          <Input
            id="current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="输入当前密码"
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="new-password" className="text-sm font-medium">新密码</label>
          <Input
            id="new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="输入新密码"
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="confirm-password" className="text-sm font-medium">确认新密码</label>
          <Input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="再次输入新密码"
          />
        </div>
        
        <div className="bg-yellow-50 text-yellow-800 p-4 rounded-md text-sm flex items-start mt-4">
          <AlertCircle className="h-5 w-5 mr-2 shrink-0 text-yellow-600" />
          <p>请确保您的新密码足够强壮，包含字母、数字和特殊字符的组合。</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleChangePassword} disabled={isUpdating}>
          {isUpdating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              更新中...
            </>
          ) : (
            '更新密码'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

const Profile = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  
  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/chat')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">个人中心</h1>
          </div>
          
          <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                退出登录
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>确认退出登录</DialogTitle>
                <DialogDescription>
                  您确定要退出当前账号吗？您将需要重新登录以访问您的账户。
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setLogoutDialogOpen(false)}>
                  取消
                </Button>
                <Button variant="destructive" onClick={handleLogout}>
                  确认退出
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full md:w-auto grid-cols-3 md:inline-flex">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden md:inline">个人资料</span>
            </TabsTrigger>
            <TabsTrigger value="subscription" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              <span className="hidden md:inline">会员订阅</span>
            </TabsTrigger>
            <TabsTrigger value="password" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              <span className="hidden md:inline">修改密码</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile">
            <ProfileInfo />
          </TabsContent>
          
          <TabsContent value="subscription">
            <VipSubscription />
          </TabsContent>
          
          <TabsContent value="password">
            <PasswordChange />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Profile;
