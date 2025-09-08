import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  Home,
  BookOpen, 
  FileText, 
  List, 
  Calendar, 
  Package, 
  BookmarkMinus, 
  Copy
} from 'lucide-react';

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
    icon: Calendar,
  },
  {
    title: '素材库',
    href: '/v2/materials',
    icon: Package,
  },
  {
    title: '摘要库',
    href: '/v2/summaries',
    icon: BookmarkMinus,
  },
  {
    title: '仿写库',
    href: '/v2/imitations',
    icon: Copy,
  },
];

export const V2Sidebar: React.FC = () => {
  const location = useLocation();

  return (
    <aside className="w-64 border-r border-border bg-muted/10">
      <div className="p-6">
        {/* 选题助手区域 */}
        <div className="mb-6 p-4 bg-card rounded-lg border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Home className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-medium">选题助手</p>
              <p className="text-xs text-muted-foreground">AI智能助手</p>
            </div>
          </div>
        </div>

        {/* 导航菜单 */}
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <IconComponent className="w-4 h-4" />
                {item.title}
              </NavLink>
            );
          })}
          
          {/* 码字统计 */}
          <NavLink
            to="/v2/statistics"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              location.pathname === '/v2/statistics'
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <Calendar className="w-4 h-4" />
            码字统计
          </NavLink>
          
          {/* 公告栏 */}
          <NavLink
            to="/v2/announcements"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              location.pathname === '/v2/announcements'
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <BookmarkMinus className="w-4 h-4" />
            公告栏
          </NavLink>
        </nav>

        {/* 底部按钮 */}
        <div className="mt-8 space-y-2">
          <button className="w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg border border-border hover:bg-muted transition-colors">
            开发者模式
          </button>
          <button className="w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg border border-border hover:bg-muted transition-colors">
            云端文件
          </button>
        </div>
      </div>
    </aside>
  );
};