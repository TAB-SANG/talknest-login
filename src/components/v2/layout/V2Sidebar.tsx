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
    title: '总览',
    href: '/system-v2',
    icon: Home,
  },
  {
    title: '小说库',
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
        </nav>
      </div>
    </aside>
  );
};