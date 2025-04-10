
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft,
  Trash2,
  CloudDownload,
  LogIn,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NovelHeaderProps {
  title: string;
  isLoading: boolean;
  isUserLoggedIn: boolean;
  onLoadFromCloud: () => void;
  onClearLocalData: () => void;
  onLogin: () => void;
}

const NovelHeader = ({ 
  title, 
  isLoading, 
  isUserLoggedIn, 
  onLoadFromCloud, 
  onClearLocalData, 
  onLogin 
}: NovelHeaderProps) => {
  const navigate = useNavigate();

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
        <h1 className="text-xl font-bold text-purple-600">{title}</h1>
      </div>
      
      <div className="flex gap-2">
        {/* 清除本地数据按钮 */}
        <Button
          variant="outline"
          onClick={onClearLocalData}
          className="flex items-center gap-1 text-destructive"
        >
          <Trash2 className="h-4 w-4" />
          清除本地数据
        </Button>
        
        {isUserLoggedIn ? (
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
            onClick={onLogin}
            className="flex items-center gap-1"
          >
            <LogIn className="h-4 w-4" />
            登录
          </Button>
        )}
      </div>
    </header>
  );
};

export default NovelHeader;
