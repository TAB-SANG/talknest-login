import React from 'react';
import { useNavigate } from 'react-router-dom';
import { NotificationBell } from './NotificationBell';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/hooks/useAuth';
import { User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

export const V2Header: React.FC = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('退出登录成功');
      navigate('/login');
    } catch (error) {
      console.error('退出登录失败:', error);
      toast.error('退出登录失败');
    }
  };
  
  return (
    <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-3 sm:px-6 md:px-8 py-3 sm:py-4 md:py-5">
        <div className="flex items-center justify-between">
          <h1 className={`font-xingkai bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent ${
            isMobile ? 'text-base ml-12' : 'text-title-2'
          }`}>
            {isMobile ? '码字系统' : '恭喜宿主觉醒码字系统,码字即可变强'}
          </h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="w-9 h-9 rounded-full hover:bg-primary/5 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 z-50 bg-background">
                <div className="px-2 py-2 border-b border-border/50">
                  <p className="text-sm font-medium text-foreground truncate">{user?.email || '用户'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">个人中心</p>
                </div>
                <DropdownMenuItem onClick={() => navigate('/v2/profile')}>
                  <User className="w-4 h-4 mr-2" />
                  个人资料
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                  <LogOut className="w-4 h-4 mr-2" />
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};