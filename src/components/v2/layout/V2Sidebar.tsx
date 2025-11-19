import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  BookOpen, 
  FileText, 
  List, 
  Calendar, 
  Package, 
  PenTool, 
  Copy,
  BarChart3,
  Bell,
  User,
  LogOut,
  Menu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';

const navigationItems = [
  {
    title: '小说创作',
    href: '/v2/novels',
    icon: BookOpen,
  },
  {
    title: '大纲库',
    href: '/v2/outlines',
    icon: FileText,
  },
  {
    title: '细纲库',
    href: '/v2/detailed-outlines',
    icon: List,
  },
  {
    title: '章纲库',
    href: '/v2/chapter-outlines',
    icon: Package,
  },
  {
    title: '素材库',
    href: '/v2/materials',
    icon: Calendar,
  },
  {
    title: '摘要库',
    href: '/v2/summaries',
    icon: PenTool,
  },
  {
    title: '仿写库',
    href: '/v2/imitations',
    icon: Copy,
  },
  {
    title: '码字统计',
    href: '/v2/statistics',
    icon: BarChart3,
  },
  {
    title: '公告栏',
    href: '/v2/announcements',
    icon: Bell,
  },
];

export const V2Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('退出登录成功');
      navigate('/login');
      setOpen(false);
    } catch (error) {
      console.error('退出登录失败:', error);
      toast.error('退出登录失败');
    }
  };

  const handleNavClick = () => {
    if (isMobile) {
      setOpen(false);
    }
  };

  const SidebarContent = () => (
    <div className="h-full border-r border-border/50 bg-background flex flex-col">
      <div className="flex-1 p-5 overflow-y-auto">
        {/* 码字系统区域 - 可点击 */}
        <div 
          className="mb-8 p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl border border-primary/20 cursor-pointer hover:from-primary/10 hover:to-primary/15 hover:border-primary/30 transition-all duration-300 shadow-sm hover:shadow-purple-glow/50 will-change-transform transform hover:-translate-y-0.5"
          onClick={() => {
            navigate('/v2/novels');
            handleNavClick();
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md">
              <span className="text-base font-bold text-white">码</span>
            </div>
            <div>
              <p className="font-semibold text-base text-foreground">码字系统</p>
              <p className="text-xs text-muted-foreground mt-0.5">Writing System</p>
            </div>
          </div>
        </div>

        {/* 导航菜单 */}
        <nav className="space-y-1.5">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <NavLink
                key={item.href}
                to={item.href}
                onClick={handleNavClick}
                className={cn(
                  "relative flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ease-out group",
                  isActive
                    ? "bg-gradient-to-r from-primary/15 to-primary/5 text-primary font-semibold shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40 font-medium"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-primary-500 to-primary-700 rounded-r-full shadow-purple-glow" />
                )}
                <IconComponent className={cn(
                  "w-4 h-4 transition-transform duration-200",
                  isActive ? "scale-110" : "group-hover:scale-105"
                )} />
                {item.title}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* 底部用户中心区域 */}
      <div className="p-5 border-t border-border/50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="w-full justify-start gap-3 h-auto py-3 px-4 hover:bg-primary/5 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <p className="text-sm font-medium text-foreground truncate">{user?.email || '用户'}</p>
                <p className="text-xs text-muted-foreground">个人中心</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-48 mb-2">
            <DropdownMenuItem onClick={() => {
              navigate('/v2/profile');
              handleNavClick();
            }}>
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
  );

  // 移动端：Sheet抽屉式侧边栏
  if (isMobile) {
    return (
      <>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="fixed top-4 left-4 z-50 md:hidden bg-background/80 backdrop-blur-sm border border-border/50 shadow-md hover:shadow-lg"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </>
    );
  }

  // 桌面端：固定侧边栏
  return (
    <aside className="hidden md:block w-56">
      <SidebarContent />
    </aside>
  );
};
