
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft, CloudUpload, CloudOff, Loader2 } from 'lucide-react';
import { User } from '@/contexts/AuthContext'; // Updated to use our User type

interface NovelHeaderProps {
  title: string;
  user: User | null;
  isSyncing: boolean;
  onSyncToSupabase: () => Promise<void>;
  onGoBack: (e: React.MouseEvent) => void;
}

const NovelHeader = ({ 
  title, 
  user, 
  isSyncing, 
  onSyncToSupabase, 
  onGoBack 
}: NovelHeaderProps) => {
  const navigate = useNavigate();

  return (
    <header className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onGoBack}
          className="mr-2"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-purple-600">{title}</h1>
      </div>
      
      {user && (
        <Button
          variant="outline"
          onClick={onSyncToSupabase}
          disabled={isSyncing}
          className="flex items-center gap-1"
        >
          {isSyncing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              同步中...
            </>
          ) : (
            <>
              <CloudUpload className="h-4 w-4" />
              保存到云端
            </>
          )}
        </Button>
      )}
      
      {!user && (
        <Button
          variant="outline"
          onClick={() => navigate('/login')}
          className="flex items-center gap-1"
        >
          <CloudOff className="h-4 w-4" />
          未登录
        </Button>
      )}
    </header>
  );
};

export default NovelHeader;
