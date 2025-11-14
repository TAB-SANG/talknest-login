import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { V2Sidebar } from './V2Sidebar';
import { V2Header } from './V2Header';
import { Settings, Cloud } from 'lucide-react';
import { DeveloperModePanel } from '@/components/debug/DeveloperModePanel';
import { useAdminCheck } from '@/hooks/useAdminCheck';

interface V2LayoutProps {
  children: React.ReactNode;
}

export const V2Layout: React.FC<V2LayoutProps> = ({ children }) => {
  const [isDeveloperModeOpen, setIsDeveloperModeOpen] = useState(false);
  const navigate = useNavigate();
  const { isAdmin } = useAdminCheck();

  return (
    <div className="min-h-screen bg-background">
      <V2Header />
      <div className="flex">
        <V2Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      
      {/* 固定在屏幕左下角的工具按钮 */}
      <div className="fixed bottom-0 left-0 p-4 z-50">
        <div className="flex flex-col-reverse gap-2">
          {isAdmin && (
            <button 
              onClick={() => setIsDeveloperModeOpen(true)}
              className="px-3 py-2 text-xs text-muted-foreground/80 hover:text-muted-foreground rounded-md bg-muted/20 hover:bg-muted/40 transition-all duration-200 flex items-center gap-2 border border-border/30 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
            >
              <Settings className="w-3.5 h-3.5" />
              开发者模式
            </button>
          )}
          <button 
            onClick={() => navigate('/cloud-files')}
            className="px-3 py-2 text-xs text-muted-foreground/80 hover:text-muted-foreground rounded-md bg-muted/20 hover:bg-muted/40 transition-all duration-200 flex items-center gap-2 border border-border/30 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
          >
            <Cloud className="w-3.5 h-3.5" />
            云端文件
          </button>
        </div>
      </div>

      {/* 开发者模式面板 */}
      <DeveloperModePanel 
        isOpen={isDeveloperModeOpen}
        onClose={() => setIsDeveloperModeOpen(false)}
      />
    </div>
  );
};