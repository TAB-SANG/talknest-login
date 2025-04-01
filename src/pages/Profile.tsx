
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const Profile = () => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isLoading, isAuthenticated, navigate]);
  
  const handleUpdateProfile = async () => {
    if (!user) return;
    
    try {
      setIsUpdating(true);
      
      const { error } = await supabase.auth.updateUser({
        data: {
          display_name: displayName,
        }
      });
      
      if (error) {
        throw error;
      }
      
      toast.success('个人资料已更新');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('更新个人资料失败，请重试');
    } finally {
      setIsUpdating(false);
    }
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
      <h1 className="text-2xl font-bold mb-6">个人中心</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>个人资料</CardTitle>
            <CardDescription>
              更新您的个人信息
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center mb-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatarUrl} alt={user.displayName} />
                <AvatarFallback>{user.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input
                id="email"
                value={user.email || ''}
                disabled
                className="bg-muted"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="displayName">显示名称</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleUpdateProfile} 
              disabled={isUpdating}
              className="ml-auto"
            >
              {isUpdating ? '更新中...' : '更新资料'}
            </Button>
          </CardFooter>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>会员状态</CardTitle>
            <CardDescription>
              查看您的会员权益
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">当前状态</p>
                <p className="text-sm text-muted-foreground">
                  {user.isVip ? '会员用户' : '免费用户'}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm ${
                user.isVip ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
              }`}>
                {user.isVip ? '已激活' : '未激活'}
              </div>
            </div>
            
            {user.isVip && user.vipExpiry && (
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">到期时间</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(user.vipExpiry).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
            
            {!user.isVip && (
              <Button className="w-full mt-4" variant="outline">
                升级到会员
              </Button>
            )}
          </CardContent>
        </Card>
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
