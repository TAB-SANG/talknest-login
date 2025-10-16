
import React from 'react';
import { Button } from '@/components/ui/button';
import { LogIn } from 'lucide-react';

interface SimpleNovelHeaderProps {
  title: string;
  isLoading: boolean;
  isUserLoggedIn: boolean;
  onLogin: () => void;
}

const SimpleNovelHeader = ({
  title,
  isLoading,
  isUserLoggedIn,
  onLogin
}: SimpleNovelHeaderProps) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-screen-xl mx-auto p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>
          
          <div className="flex items-center space-x-2">
            {!isUserLoggedIn && (
              <Button
                variant="default"
                size="sm"
                onClick={onLogin}
                className="flex items-center gap-2"
              >
                <LogIn className="h-4 w-4" />
                登录
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleNovelHeader;
