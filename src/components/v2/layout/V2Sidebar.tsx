import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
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
  Settings,
  Cloud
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
    title: '互字统计',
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

  return (
    <aside className="w-52 border-r border-border bg-background flex flex-col h-full">
      <div className="flex-1 p-4 overflow-y-auto">
        {/* 选题助手区域 */}
        <div className="mb-6 p-3 bg-muted/30 rounded-lg border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-medium">助</span>
            </div>
            <div>
              <p className="font-medium text-sm">选题助手</p>
            </div>
          </div>
        </div>

        {/* 导航菜单 */}
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <IconComponent className="w-4 h-4" />
                {item.title}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* 底部按钮 - 固定在底部 */}
      <div className="mt-auto p-4 border-t border-border space-y-2">
        <button className="w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded border border-border hover:bg-muted/50 transition-colors flex items-center gap-2">
          <Settings className="w-4 h-4" />
          开发者模式
        </button>
        <button className="w-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded border border-border hover:bg-muted/50 transition-colors flex items-center gap-2">
          <Cloud className="w-4 h-4" />
          云端文件
        </button>
      </div>
    </aside>
  );
};