
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft, CloudDownload, LogIn, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface NovelEditorHeaderProps {
  onLoadFromCloud: () => void;
  isLoading: boolean;
}

export function NovelEditorHeader({ onLoadFromCloud, isLoading }: NovelEditorHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoBack = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/');
  };

  return (
    <header className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleGoBack}
          className="mr-2"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-purple-600">小说库</h1>
      </div>
      
      {user ? (
        <Button
          variant="outline"
          onClick={onLoadFromCloud}
          disabled={isLoading}
          className="flex items-center gap-1"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              加载中...
            </>
          ) : (
            <>
              <CloudDownload className="h-4 w-4" />
              从云端加载
            </>
          )}
        </Button>
      ) : (
        <Button
          variant="outline"
          onClick={() => navigate('/login')}
          className="flex items-center gap-1"
        >
          <LogIn className="h-4 w-4" />
          登录
        </Button>
      )}
    </header>
  );
}
